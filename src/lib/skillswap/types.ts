import { z } from "zod";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const CATEGORIES = [
  "Programming",
  "Design",
  "Languages",
  "Music",
  "Cooking",
  "Fitness",
  "Academics",
  "Career",
] as const;

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;
export const MINUTE_MS = 60_000;
export const HOUR_MS = 3_600_000;

const memberSchema = z.object({ id: z.string(), name: z.string() });

const slotSchema = z.object({
  id: z.string(),
  /** Start time, epoch milliseconds. */
  start: z.number(),
  /** Booking holding this slot, or null when it is free. Each slot takes one learner. */
  bookingId: z.string().nullable(),
});

const offerSchema = z.object({
  id: z.string(),
  title: z.string(),
  mentorId: z.string(),
  mentorName: z.string(),
  category: z.string(),
  level: z.enum(LEVELS),
  durationMinutes: z.union([z.literal(30), z.literal(60)]),
  creditCost: z.number().int().min(1).max(5),
  averageRating: z.number(),
  ratingCount: z.number().int(),
  slots: z.array(slotSchema),
});

const bookingSchema = z.object({
  id: z.string(),
  offerId: z.string(),
  slotId: z.string(),
  learnerId: z.string(),
  learnerName: z.string(),
  mentorId: z.string(),
  mentorName: z.string(),
  title: z.string(),
  start: z.number(),
  durationMinutes: z.union([z.literal(30), z.literal(60)]),
  creditCost: z.number().int(),
  status: z.enum(["Booked", "Completed", "Cancelled"]),
  rating: z.number().int().nullable(),
  createdAt: z.number(),
});

const ledgerEntrySchema = z.object({
  id: z.string(),
  memberId: z.string(),
  type: z.enum(["booking", "refund", "earning"]),
  /** Signed credits: negative for a booking, positive for a refund or earning. */
  amount: z.number().int(),
  bookingId: z.string(),
  date: z.number(),
  note: z.string(),
});

export const appStateSchema = z.object({
  version: z.literal(1),
  activeMemberId: z.string(),
  members: z.array(memberSchema),
  offers: z.array(offerSchema),
  bookings: z.array(bookingSchema),
  ledger: z.array(ledgerEntrySchema),
  nextBooking: z.number().int(),
  nextLedger: z.number().int(),
  nextOffer: z.number().int(),
});

export type Member = z.infer<typeof memberSchema>;
export type Slot = z.infer<typeof slotSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;
export type AppState = z.infer<typeof appStateSchema>;
export type Level = (typeof LEVELS)[number];
