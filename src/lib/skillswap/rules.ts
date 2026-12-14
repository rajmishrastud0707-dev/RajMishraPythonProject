import {
  FULL_REFUND_WINDOW_MS,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  MINUTE_MS,
  STARTING_CREDITS,
} from "./types";
import type { AppState, Booking, LedgerEntry, Offer, Slot } from "./types";

export type RuleResult =
  { ok: true; state: AppState; message: string; refId: string } | { ok: false; error: string };

const fail = (error: string): RuleResult => ({ ok: false, error });

const credits = (amount: number) => `${amount} ${amount === 1 ? "credit" : "credits"}`;

/** A member's balance is always the starting credits plus the sum of their ledger entries. */
export function balanceOf(state: AppState, memberId: string): number {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, STARTING_CREDITS);
}

export function isSlotOpen(slot: Slot, now: number): boolean {
  return slot.bookingId === null && slot.start > now;
}

export function openSlots(offer: Offer, now: number): Slot[] {
  return offer.slots.filter((slot) => isSlotOpen(slot, now));
}

export function refundFor(booking: Booking, now: number): number {
  return booking.start - now >= FULL_REFUND_WINDOW_MS
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5);
}

function withEntry(state: AppState, entry: Omit<LedgerEntry, "id">): AppState {
  return {
    ...state,
    ledger: [...state.ledger, { id: `LG-${state.nextLedger}`, ...entry }],
    nextLedger: state.nextLedger + 1,
  };
}

function withSlotHolder(
  state: AppState,
  offerId: string,
  slotId: string,
  bookingId: string | null,
): AppState {
  return {
    ...state,
    offers: state.offers.map((offer) =>
      offer.id === offerId
        ? {
            ...offer,
            slots: offer.slots.map((slot) => (slot.id === slotId ? { ...slot, bookingId } : slot)),
          }
        : offer,
    ),
  };
}

function withBooking(state: AppState, bookingId: string, patch: Partial<Booking>): AppState {
  return {
    ...state,
    bookings: state.bookings.map((booking) =>
      booking.id === bookingId ? { ...booking, ...patch } : booking,
    ),
  };
}

export function bookSlot(
  state: AppState,
  input: { learnerId: string; offerId: string; slotId: string },
  now: number,
): RuleResult {
  const learner = state.members.find((member) => member.id === input.learnerId);
  const offer = state.offers.find((candidate) => candidate.id === input.offerId);
  if (!learner || !offer) return fail("That offer is no longer available.");
  if (offer.mentorId === learner.id) {
    return fail("You can't book your own offer. Switch to another demo member to book it.");
  }
  const slot = offer.slots.find((candidate) => candidate.id === input.slotId);
  if (!slot) return fail("Pick a time slot before confirming.");
  if (slot.bookingId !== null) {
    return fail("That slot has already been taken. Please pick another time.");
  }
  if (slot.start <= now) {
    return fail("That slot is in the past and can no longer be booked.");
  }

  const active = state.bookings.filter(
    (booking) => booking.learnerId === learner.id && booking.status === "Booked",
  );
  if (active.length >= MAX_ACTIVE_BOOKINGS) {
    return fail(
      `You already have ${MAX_ACTIVE_BOOKINGS} active bookings. Cancel one, or wait for one to be completed, before booking another.`,
    );
  }
  const end = slot.start + offer.durationMinutes * MINUTE_MS;
  const clash = active.find(
    (booking) =>
      slot.start < booking.start + booking.durationMinutes * MINUTE_MS && booking.start < end,
  );
  if (clash) {
    return fail(
      `This time overlaps your booking ${clash.id} ("${clash.title}"). Pick a different slot.`,
    );
  }
  const balance = balanceOf(state, learner.id);
  if (balance < offer.creditCost) {
    return fail(
      `Not enough credits: this session costs ${credits(offer.creditCost)} and you have ${credits(balance)}.`,
    );
  }

  const bookingId = `BK-${state.nextBooking}`;
  const booking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: learner.id,
    learnerName: learner.name,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    title: offer.title,
    start: slot.start,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    status: "Booked",
    rating: null,
    createdAt: now,
  };
  let next: AppState = {
    ...state,
    bookings: [...state.bookings, booking],
    nextBooking: state.nextBooking + 1,
  };
  next = withSlotHolder(next, offer.id, slot.id, bookingId);
  next = withEntry(next, {
    memberId: learner.id,
    type: "booking",
    amount: -offer.creditCost,
    bookingId,
    date: now,
    note: `Booked "${offer.title}" with ${offer.mentorName}`,
  });
  return {
    ok: true,
    state: next,
    refId: bookingId,
    message: `Booking ${bookingId} confirmed. ${credits(offer.creditCost)} deducted from your wallet.`,
  };
}

export function cancelBooking(
  state: AppState,
  input: { bookingId: string; memberId: string },
  now: number,
): RuleResult {
  const booking = state.bookings.find((candidate) => candidate.id === input.bookingId);
  if (!booking || booking.learnerId !== input.memberId) {
    return fail("That booking isn't one of your sessions.");
  }
  if (booking.status !== "Booked") {
    return fail(`Only booked sessions can be cancelled. ${booking.id} is ${booking.status}.`);
  }
  const refund = refundFor(booking, now);
  const full = refund === booking.creditCost;
  let next = withBooking(state, booking.id, { status: "Cancelled" });
  next = withSlotHolder(next, booking.offerId, booking.slotId, null);
  next = withEntry(next, {
    memberId: booking.learnerId,
    type: "refund",
    amount: refund,
    bookingId: booking.id,
    date: now,
    note: `${full ? "Full" : "50%"} refund for cancelling "${booking.title}"`,
  });
  return {
    ok: true,
    state: next,
    refId: booking.id,
    message: full
      ? `${booking.id} cancelled. Full refund of ${credits(refund)} added to your wallet.`
      : `${booking.id} cancelled less than 2 hours before the start, so 50% was refunded: ${credits(refund)}.`,
  };
}

export function completeBooking(
  state: AppState,
  input: { bookingId: string; mentorId: string },
  now: number,
): RuleResult {
  const booking = state.bookings.find((candidate) => candidate.id === input.bookingId);
  if (!booking || booking.mentorId !== input.mentorId) {
    return fail("That session isn't on one of your offers.");
  }
  if (booking.status === "Cancelled") {
    return fail(`${booking.id} was cancelled, so it can't be marked completed.`);
  }
  if (booking.status === "Completed") {
    return fail(`${booking.id} is already completed.`);
  }
  if (now < booking.start) {
    return fail(`${booking.id} hasn't started yet. You can complete it after its start time.`);
  }
  let next = withBooking(state, booking.id, { status: "Completed" });
  next = withEntry(next, {
    memberId: booking.mentorId,
    type: "earning",
    amount: booking.creditCost,
    bookingId: booking.id,
    date: now,
    note: `Taught "${booking.title}" to ${booking.learnerName}`,
  });
  return {
    ok: true,
    state: next,
    refId: booking.id,
    message: `${booking.id} marked completed. You earned ${credits(booking.creditCost)}.`,
  };
}

export function rateBooking(
  state: AppState,
  input: { bookingId: string; memberId: string; rating: number },
): RuleResult {
  const booking = state.bookings.find((candidate) => candidate.id === input.bookingId);
  if (!booking || booking.learnerId !== input.memberId) {
    return fail("That booking isn't one of your sessions.");
  }
  if (booking.status !== "Completed") {
    return fail("You can rate a session only after it is completed.");
  }
  if (booking.rating !== null) {
    return fail(`You already rated ${booking.id}. Each session can be rated once.`);
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return fail("A rating must be a whole number from 1 to 5.");
  }
  const next = withBooking(state, booking.id, { rating: input.rating });
  return {
    ok: true,
    refId: booking.id,
    message: `Thanks! You rated "${booking.title}" ${input.rating} out of 5.`,
    state: {
      ...next,
      offers: next.offers.map((offer) => {
        if (offer.id !== booking.offerId) return offer;
        const ratingCount = offer.ratingCount + 1;
        const total = offer.averageRating * offer.ratingCount + input.rating;
        return {
          ...offer,
          ratingCount,
          averageRating: Math.round((total / ratingCount) * 100) / 100,
        };
      }),
    },
  };
}

export type OfferInput = {
  mentorId: string;
  title: string;
  category: string;
  level: string;
  durationMinutes: number;
  creditCost: number;
  slotStarts: number[];
};

export function createOffer(state: AppState, input: OfferInput, now: number): RuleResult {
  const mentor = state.members.find((member) => member.id === input.mentorId);
  if (!mentor) return fail("Pick a demo member before creating an offer.");

  const errors: string[] = [];
  const title = input.title.trim();
  const category = input.category.trim();
  const level = LEVELS.find((candidate) => candidate === input.level);
  const duration =
    input.durationMinutes === 30 ? 30 : input.durationMinutes === 60 ? 60 : undefined;
  if (!title) errors.push("Add a title.");
  if (!category) errors.push("Choose a category.");
  if (!level) errors.push("Choose a level.");
  if (!duration) errors.push("Duration must be 30 or 60 minutes.");
  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    errors.push("Credit cost must be a whole number from 1 to 5.");
  }
  if (input.slotStarts.length === 0) {
    errors.push("Add at least one time slot.");
  } else if (input.slotStarts.some((start) => !Number.isFinite(start) || start <= now)) {
    errors.push("Every time slot must be in the future.");
  } else if (new Set(input.slotStarts).size !== input.slotStarts.length) {
    errors.push("Each time slot must be different.");
  }
  if (errors.length > 0 || !level || !duration) {
    return fail(`Offer not created. ${errors.join(" ")}`);
  }

  const id = `OF-${String(state.nextOffer).padStart(2, "0")}`;
  const offer: Offer = {
    id,
    title,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category,
    level,
    durationMinutes: duration,
    creditCost: input.creditCost,
    averageRating: 0,
    ratingCount: 0,
    slots: input.slotStarts
      .toSorted((a, b) => a - b)
      .map((start, index) => ({ id: `${id}-S${index + 1}`, start, bookingId: null })),
  };
  return {
    ok: true,
    refId: id,
    message: `"${title}" is now live in the Marketplace with ${offer.slots.length} open ${offer.slots.length === 1 ? "slot" : "slots"}.`,
    state: { ...state, offers: [...state.offers, offer], nextOffer: state.nextOffer + 1 },
  };
}
