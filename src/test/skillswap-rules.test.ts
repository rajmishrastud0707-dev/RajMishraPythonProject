import { describe, expect, it } from "vitest";

import {
  balanceOf,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  openSlots,
  rateBooking,
  type RuleResult,
} from "@/lib/skillswap/rules";
import { createSeedState } from "@/lib/skillswap/seed";
import { HOUR_MS, type AppState } from "@/lib/skillswap/types";

// On the hour, so seeded slot offsets are exact hours from NOW.
const NOW = Date.UTC(2026, 11, 14, 9, 0, 0);

function ok(result: RuleResult): AppState {
  if (!result.ok) throw new Error(result.error);
  return result.state;
}
function error(result: RuleResult): string {
  if (result.ok) throw new Error("expected the rule to block this");
  return result.error;
}
function slotAt(state: AppState, offerId: string, hours: number): string {
  const slot = state.offers
    .find((offer) => offer.id === offerId)
    ?.slots.find((candidate) => candidate.start === NOW + hours * HOUR_MS);
  if (!slot) throw new Error(`no slot at +${hours}h on ${offerId}`);
  return slot.id;
}
const book = (state: AppState, learnerId: string, offerId: string, hours: number, now = NOW) =>
  bookSlot(state, { learnerId, offerId, slotId: slotAt(state, offerId, hours) }, now);

describe("seed data", () => {
  const state = createSeedState(NOW);

  it("has at least 12 offers, 4 members and one fully booked offer", () => {
    expect(state.offers.length).toBeGreaterThanOrEqual(12);
    expect(state.members).toHaveLength(4);
    expect(state.offers.some((offer) => openSlots(offer, NOW).length === 0)).toBe(true);
  });

  it("keeps every open slot within the next 7 days", () => {
    for (const offer of state.offers) {
      for (const slot of openSlots(offer, NOW)) {
        expect(slot.start - NOW).toBeLessThanOrEqual(7 * 24 * HOUR_MS);
      }
    }
  });

  it("gives each member 10 credits plus their ledger entries", () => {
    for (const member of state.members) {
      const sum = state.ledger
        .filter((entry) => entry.memberId === member.id)
        .reduce((total, entry) => total + entry.amount, 0);
      expect(balanceOf(state, member.id)).toBe(10 + sum);
    }
    expect(balanceOf(state, "m-aarav")).toBe(4);
  });
});

describe("booking", () => {
  it("deducts credits at once, records a ledger entry and takes the slot", () => {
    const seed = createSeedState(NOW);
    const result = book(seed, "m-rohan", "OF-02", 30);
    const state = ok(result);
    expect(result.ok && result.refId).toBe("BK-1010");
    expect(balanceOf(state, "m-rohan")).toBe(balanceOf(seed, "m-rohan") - 4);
    expect(state.ledger.at(-1)).toMatchObject({
      type: "booking",
      amount: -4,
      bookingId: "BK-1010",
    });
    expect(error(book(state, "m-meera", "OF-02", 30))).toMatch(/already been taken/);
  });

  it("gives each booking a unique ID", () => {
    const first = ok(book(createSeedState(NOW), "m-priya", "OF-09", 7));
    const second = ok(book(first, "m-priya", "OF-13", 24));
    const ids = second.bookings.map((booking) => booking.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("blocks booking your own offer", () => {
    expect(error(book(createSeedState(NOW), "m-aarav", "OF-01", 26))).toMatch(/own offer/);
  });

  it("blocks a slot that is in the past", () => {
    const state = createSeedState(NOW);
    expect(error(book(state, "m-priya", "OF-13", 2, NOW + 3 * HOUR_MS))).toMatch(/in the past/);
  });

  it("blocks when credits are insufficient", () => {
    // Aarav starts the demo with 4 credits; this offer costs 5.
    const state = createSeedState(NOW);
    const afterCancel = ok(
      cancelBooking(state, { bookingId: "BK-1007", memberId: "m-aarav" }, NOW),
    );
    expect(balanceOf(afterCancel, "m-aarav")).toBe(6);
    const afterSpend = ok(book(afterCancel, "m-aarav", "OF-12", 56));
    expect(balanceOf(afterSpend, "m-aarav")).toBe(3);
    expect(error(book(afterSpend, "m-aarav", "OF-11", 77))).toMatch(/Not enough credits/);
  });

  it("blocks a fourth active booking", () => {
    let state = createSeedState(NOW);
    state = ok(book(state, "m-priya", "OF-13", 24));
    state = ok(book(state, "m-priya", "OF-13", 48));
    state = ok(book(state, "m-priya", "OF-13", 72));
    expect(error(book(state, "m-priya", "OF-13", 96))).toMatch(/3 active bookings/);
  });

  it("blocks a booking that overlaps another of the learner's bookings", () => {
    let state = createSeedState(NOW);
    state = ok(book(state, "m-priya", "OF-01", 26));
    expect(error(book(state, "m-priya", "OF-11", 26))).toMatch(/overlaps/);
  });
});

describe("cancelling", () => {
  it("refunds in full 2 hours or more before the start and reopens the slot", () => {
    const seed = createSeedState(NOW);
    const booked = ok(book(seed, "m-rohan", "OF-02", 30));
    const state = ok(
      cancelBooking(booked, { bookingId: "BK-1010", memberId: "m-rohan" }, NOW + 28 * HOUR_MS),
    );
    expect(balanceOf(state, "m-rohan")).toBe(balanceOf(seed, "m-rohan"));
    expect(state.ledger.at(-1)).toMatchObject({ type: "refund", amount: 4, bookingId: "BK-1010" });
    expect(ok(book(state, "m-meera", "OF-02", 30)).bookings.at(-1)?.learnerId).toBe("m-meera");
  });

  it("refunds half, rounded down, less than 2 hours before the start", () => {
    const seed = createSeedState(NOW);
    const booked = ok(book(seed, "m-rohan", "OF-12", 8));
    const state = ok(
      cancelBooking(booked, { bookingId: "BK-1010", memberId: "m-rohan" }, NOW + 7 * HOUR_MS),
    );
    // Cost 3: Math.floor(3 * 0.5) = 1.
    expect(state.ledger.at(-1)).toMatchObject({ type: "refund", amount: 1 });
    expect(balanceOf(state, "m-rohan")).toBe(balanceOf(seed, "m-rohan") - 2);
  });

  it("allows cancelling only a Booked session", () => {
    const state = createSeedState(NOW);
    expect(error(cancelBooking(state, { bookingId: "BK-1002", memberId: "m-aarav" }, NOW))).toMatch(
      /Only booked sessions/,
    );
    expect(error(cancelBooking(state, { bookingId: "BK-1008", memberId: "m-priya" }, NOW))).toMatch(
      /Only booked sessions/,
    );
  });
});

describe("completing", () => {
  it("credits the mentor with an earning entry after the start time", () => {
    const seed = createSeedState(NOW);
    const state = ok(completeBooking(seed, { bookingId: "BK-1003", mentorId: "m-meera" }, NOW));
    expect(state.bookings.find((booking) => booking.id === "BK-1003")?.status).toBe("Completed");
    expect(state.ledger.at(-1)).toMatchObject({ type: "earning", amount: 1, memberId: "m-meera" });
    expect(balanceOf(state, "m-meera")).toBe(balanceOf(seed, "m-meera") + 1);
  });

  it("never completes before the start time, or a cancelled session", () => {
    const seed = createSeedState(NOW);
    expect(
      error(completeBooking(seed, { bookingId: "BK-1005", mentorId: "m-priya" }, NOW)),
    ).toMatch(/hasn't started/);
    expect(
      error(completeBooking(seed, { bookingId: "BK-1008", mentorId: "m-meera" }, NOW)),
    ).toMatch(/cancelled/);
  });
});

describe("rating", () => {
  it("updates the offer average once, only for a completed session", () => {
    const seed = createSeedState(NOW);
    const state = ok(rateBooking(seed, { bookingId: "BK-1002", memberId: "m-aarav", rating: 3 }));
    const offer = state.offers.find((candidate) => candidate.id === "OF-07");
    // Seeded at 4.5 over 30 ratings: (4.5 * 30 + 3) / 31.
    expect(offer?.ratingCount).toBe(31);
    expect(offer?.averageRating).toBeCloseTo(138 / 31, 2);
    expect(
      error(rateBooking(state, { bookingId: "BK-1002", memberId: "m-aarav", rating: 5 })),
    ).toMatch(/already rated/);
    expect(
      error(rateBooking(seed, { bookingId: "BK-1007", memberId: "m-aarav", rating: 5 })),
    ).toMatch(/after it is completed/);
    expect(
      error(rateBooking(seed, { bookingId: "BK-1002", memberId: "m-aarav", rating: 6 })),
    ).toMatch(/1 to 5/);
  });
});

describe("creating an offer", () => {
  const valid = {
    mentorId: "m-rohan",
    title: "Chess Openings",
    category: "Academics",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 2,
    slotStarts: [NOW + 5 * HOUR_MS],
  };

  it("publishes a valid offer with open slots", () => {
    const state = ok(createOffer(createSeedState(NOW), valid, NOW));
    const offer = state.offers.at(-1);
    expect(offer).toMatchObject({ title: "Chess Openings", mentorName: "Rohan", creditCost: 2 });
    expect(offer && openSlots(offer, NOW)).toHaveLength(1);
  });

  it("rejects missing fields, an invalid cost, zero slots and past slots", () => {
    const seed = createSeedState(NOW);
    expect(error(createOffer(seed, { ...valid, title: "  " }, NOW))).toMatch(/title/);
    expect(error(createOffer(seed, { ...valid, category: "" }, NOW))).toMatch(/category/);
    expect(error(createOffer(seed, { ...valid, level: "" }, NOW))).toMatch(/level/);
    expect(error(createOffer(seed, { ...valid, durationMinutes: 45 }, NOW))).toMatch(/30 or 60/);
    expect(error(createOffer(seed, { ...valid, creditCost: 0 }, NOW))).toMatch(/1 to 5/);
    expect(error(createOffer(seed, { ...valid, creditCost: 6 }, NOW))).toMatch(/1 to 5/);
    expect(error(createOffer(seed, { ...valid, slotStarts: [] }, NOW))).toMatch(/at least one/);
    expect(error(createOffer(seed, { ...valid, slotStarts: [NOW - HOUR_MS] }, NOW))).toMatch(
      /in the future/,
    );
  });
});
