import { Clock, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDateTime, formatRating } from "@/lib/skillswap/format";
import { openSlots } from "@/lib/skillswap/rules";
import type { Offer } from "@/lib/skillswap/types";

import { CreditChip } from "./ui";

type Props = {
  offer: Offer;
  now: number;
  isOwn: boolean;
  /** Called with a slot id when the learner picked a specific slot. */
  onBook: (slotId: string | null) => void;
};

export function OfferCard({ offer, now, isOwn, onBook }: Props) {
  const open = openSlots(offer, now);
  const shown = open.slice(0, 3);
  const fullyBooked = open.length === 0;

  return (
    <article
      data-testid={`offer-${offer.id}`}
      className="flex flex-col rounded-xl border-2 bg-card p-4 shadow-card"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <p className="min-w-0 truncate text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {offer.category} · {offer.level}
        </p>
        <CreditChip amount={offer.creditCost} />
      </div>
      <h3 className="mt-2 text-lg font-bold leading-snug">{offer.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        with {offer.mentorName}
        {isOwn && <span className="ml-1 font-semibold text-primary">(your offer)</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-4 text-muted-foreground" aria-hidden />
          {offer.durationMinutes} min
        </span>
        <span className="inline-flex items-center gap-1">
          <Star className="size-4 fill-credit text-credit" aria-hidden />
          {formatRating(offer.averageRating, offer.ratingCount)}
        </span>
      </div>

      <div className="mt-4 flex-1">
        {fullyBooked ? (
          <p className="inline-flex rounded-full border border-destructive bg-danger-soft px-3 py-1 text-xs font-semibold text-danger-soft-foreground">
            Fully Booked
          </p>
        ) : (
          <>
            <p className="text-xs font-medium text-muted-foreground">
              {open.length} open {open.length === 1 ? "slot" : "slots"} — tap one to book
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {shown.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onBook(slot.id)}
                  className="cursor-pointer rounded-md border border-input bg-background px-2 py-1 text-xs font-medium hover:border-primary hover:bg-accent"
                >
                  {formatDateTime(slot.start)}
                </button>
              ))}
              {open.length > shown.length && (
                <span className="px-1 py-1 text-xs text-muted-foreground">
                  +{open.length - shown.length} more
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <Button className="mt-4 w-full" disabled={fullyBooked} onClick={() => onBook(null)}>
        {fullyBooked ? "No open slots" : "Book a session"}
      </Button>
    </article>
  );
}
