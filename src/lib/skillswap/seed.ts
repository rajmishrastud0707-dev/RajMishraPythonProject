import { HOUR_MS, MINUTE_MS } from "./types";
import type { AppState, Booking, LedgerEntry, Level, Member, Offer } from "./types";

const MEMBERS: Member[] = [
  { id: "m-aarav", name: "Aarav" },
  { id: "m-priya", name: "Priya" },
  { id: "m-rohan", name: "Rohan" },
  { id: "m-meera", name: "Meera" },
];

type OfferSeed = {
  id: string;
  title: string;
  mentorId: string;
  category: string;
  level: Level;
  durationMinutes: 30 | 60;
  creditCost: number;
  averageRating: number;
  ratingCount: number;
  /** Open slots, in hours after the seed time rounded up to the hour. */
  openAt: number[];
};

const OFFERS: OfferSeed[] = [
  {
    id: "OF-01",
    title: "Python Basics for Absolute Beginners",
    mentorId: "m-aarav",
    category: "Programming",
    level: "Beginner",
    durationMinutes: 60,
    creditCost: 2,
    averageRating: 4.6,
    ratingCount: 14,
    openAt: [3, 26, 50, 98],
  },
  {
    id: "OF-02",
    title: "React Hooks Deep Dive",
    mentorId: "m-aarav",
    category: "Programming",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 4,
    averageRating: 4.8,
    ratingCount: 9,
    openAt: [5, 30, 75],
  },
  {
    id: "OF-03",
    title: "Git & GitHub Workflow",
    mentorId: "m-aarav",
    category: "Programming",
    level: "Intermediate",
    durationMinutes: 30,
    creditCost: 1,
    averageRating: 4.3,
    ratingCount: 21,
    openAt: [6, 27, 51],
  },
  {
    id: "OF-04",
    title: "Data Structures Interview Prep",
    mentorId: "m-aarav",
    category: "Career",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 5,
    averageRating: 4.9,
    ratingCount: 6,
    openAt: [48, 120],
  },
  {
    id: "OF-05",
    title: "Figma UI Design Fundamentals",
    mentorId: "m-priya",
    category: "Design",
    level: "Beginner",
    durationMinutes: 60,
    creditCost: 3,
    averageRating: 4.7,
    ratingCount: 18,
    openAt: [3, 28, 76],
  },
  {
    id: "OF-06",
    title: "Logo Sketching Workshop",
    mentorId: "m-priya",
    category: "Design",
    level: "Intermediate",
    durationMinutes: 30,
    creditCost: 2,
    averageRating: 4.2,
    ratingCount: 5,
    openAt: [6, 54],
  },
  {
    id: "OF-07",
    title: "Conversational Spanish",
    mentorId: "m-priya",
    category: "Languages",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 1,
    averageRating: 4.5,
    ratingCount: 30,
    openAt: [2, 25, 49, 73, 145],
  },
  {
    id: "OF-08",
    title: "Portfolio Review Clinic",
    mentorId: "m-priya",
    category: "Career",
    level: "Intermediate",
    durationMinutes: 30,
    creditCost: 2,
    averageRating: 4.4,
    ratingCount: 11,
    openAt: [],
  },
  {
    id: "OF-09",
    title: "Acoustic Guitar Chords",
    mentorId: "m-rohan",
    category: "Music",
    level: "Beginner",
    durationMinutes: 60,
    creditCost: 2,
    averageRating: 4.1,
    ratingCount: 8,
    openAt: [7, 31, 100],
  },
  {
    id: "OF-10",
    title: "Music Theory Essentials",
    mentorId: "m-rohan",
    category: "Music",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 3,
    averageRating: 3.9,
    ratingCount: 4,
    openAt: [52, 124],
  },
  {
    id: "OF-11",
    title: "Calculus Problem Solving",
    mentorId: "m-rohan",
    category: "Academics",
    level: "Advanced",
    durationMinutes: 60,
    creditCost: 4,
    averageRating: 4.6,
    ratingCount: 12,
    openAt: [26, 77],
  },
  {
    id: "OF-12",
    title: "South Indian Home Cooking",
    mentorId: "m-meera",
    category: "Cooking",
    level: "Beginner",
    durationMinutes: 60,
    creditCost: 3,
    averageRating: 4.9,
    ratingCount: 22,
    openAt: [8, 56, 104],
  },
  {
    id: "OF-13",
    title: "Yoga for Desk Workers",
    mentorId: "m-meera",
    category: "Fitness",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 1,
    averageRating: 4.7,
    ratingCount: 40,
    openAt: [2, 24, 48, 72, 96],
  },
  {
    id: "OF-14",
    title: "Public Speaking Confidence",
    mentorId: "m-meera",
    category: "Career",
    level: "Intermediate",
    durationMinutes: 60,
    creditCost: 3,
    averageRating: 4.0,
    ratingCount: 7,
    openAt: [10, 58],
  },
  {
    id: "OF-15",
    title: "Japanese Hiragana Crash Course",
    mentorId: "m-meera",
    category: "Languages",
    level: "Beginner",
    durationMinutes: 30,
    creditCost: 2,
    averageRating: 4.4,
    ratingCount: 10,
    openAt: [32, 80, 150],
  },
];

type BookingSeed = {
  id: string;
  offerId: string;
  learnerId: string;
  /** Session start, in hours relative to the seed time rounded up to the hour. */
  at: number;
  status: Booking["status"];
  rating: number | null;
};

// Past sessions still "Booked" let a mentor test completion; the completed, unrated one lets
// a learner test rating; the one starting within 2 hours tests the 50% refund.
const BOOKINGS: BookingSeed[] = [
  {
    id: "BK-1001",
    offerId: "OF-01",
    learnerId: "m-priya",
    at: -48,
    status: "Completed",
    rating: 5,
  },
  {
    id: "BK-1002",
    offerId: "OF-07",
    learnerId: "m-aarav",
    at: -24,
    status: "Completed",
    rating: null,
  },
  { id: "BK-1003", offerId: "OF-13", learnerId: "m-rohan", at: -3, status: "Booked", rating: null },
  { id: "BK-1004", offerId: "OF-09", learnerId: "m-meera", at: -2, status: "Booked", rating: null },
  { id: "BK-1005", offerId: "OF-08", learnerId: "m-rohan", at: 4, status: "Booked", rating: null },
  { id: "BK-1006", offerId: "OF-08", learnerId: "m-meera", at: 29, status: "Booked", rating: null },
  { id: "BK-1007", offerId: "OF-11", learnerId: "m-aarav", at: 1, status: "Booked", rating: null },
  {
    id: "BK-1008",
    offerId: "OF-12",
    learnerId: "m-priya",
    at: -72,
    status: "Cancelled",
    rating: null,
  },
  { id: "BK-1009", offerId: "OF-05", learnerId: "m-aarav", at: -5, status: "Booked", rating: null },
];

function nameOf(memberId: string): string {
  return MEMBERS.find((member) => member.id === memberId)?.name ?? "Member";
}

/** Builds the demo data, with every time placed relative to `now`. */
export function createSeedState(now: number): AppState {
  const base = Math.ceil(now / HOUR_MS) * HOUR_MS;

  const offers: Offer[] = OFFERS.map((seed) => ({
    id: seed.id,
    title: seed.title,
    mentorId: seed.mentorId,
    mentorName: nameOf(seed.mentorId),
    category: seed.category,
    level: seed.level,
    durationMinutes: seed.durationMinutes,
    creditCost: seed.creditCost,
    averageRating: seed.averageRating,
    ratingCount: seed.ratingCount,
    slots: seed.openAt.map((hours, index) => ({
      id: `${seed.id}-S${index + 1}`,
      start: base + hours * HOUR_MS,
      bookingId: null,
    })),
  }));

  const bookings: Booking[] = [];
  const ledger: LedgerEntry[] = [];
  let nextLedger = 5001;
  const addEntry = (entry: Omit<LedgerEntry, "id">) => {
    ledger.push({ id: `LG-${nextLedger}`, ...entry });
    nextLedger += 1;
  };

  for (const seed of BOOKINGS) {
    const offer = offers.find((candidate) => candidate.id === seed.offerId);
    if (!offer) continue;
    const start = base + seed.at * HOUR_MS;
    const createdAt = Math.min(start, base) - 30 * HOUR_MS;
    const slotId = `${offer.id}-B${seed.id.slice(3)}`;
    offer.slots.push({
      id: slotId,
      start,
      bookingId: seed.status === "Cancelled" ? null : seed.id,
    });
    offer.slots = offer.slots.toSorted((a, b) => a.start - b.start);

    bookings.push({
      id: seed.id,
      offerId: offer.id,
      slotId,
      learnerId: seed.learnerId,
      learnerName: nameOf(seed.learnerId),
      mentorId: offer.mentorId,
      mentorName: offer.mentorName,
      title: offer.title,
      start,
      durationMinutes: offer.durationMinutes,
      creditCost: offer.creditCost,
      status: seed.status,
      rating: seed.rating,
      createdAt,
    });

    addEntry({
      memberId: seed.learnerId,
      type: "booking",
      amount: -offer.creditCost,
      bookingId: seed.id,
      date: createdAt,
      note: `Booked "${offer.title}" with ${offer.mentorName}`,
    });
    if (seed.status === "Completed") {
      addEntry({
        memberId: offer.mentorId,
        type: "earning",
        amount: offer.creditCost,
        bookingId: seed.id,
        date: start + offer.durationMinutes * MINUTE_MS,
        note: `Taught "${offer.title}" to ${nameOf(seed.learnerId)}`,
      });
    }
    if (seed.status === "Cancelled") {
      addEntry({
        memberId: seed.learnerId,
        type: "refund",
        amount: offer.creditCost,
        bookingId: seed.id,
        date: createdAt + 2 * HOUR_MS,
        note: `Full refund for cancelling "${offer.title}"`,
      });
    }
  }

  return {
    version: 1,
    activeMemberId: "m-aarav",
    members: MEMBERS.map((member) => ({ ...member })),
    offers,
    bookings,
    ledger,
    nextBooking: 1010,
    nextLedger,
    nextOffer: 16,
  };
}
