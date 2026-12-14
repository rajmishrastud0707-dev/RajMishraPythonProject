import { Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCredits, formatDateTime } from "@/lib/skillswap/format";
import { useSkillSwap } from "@/lib/skillswap/store";
import { cn } from "@/lib/utils";

type Props = { offerId: string; initialSlotId: string | null; onClose: () => void };

export function BookingDialog({ offerId, initialSlotId, onClose }: Props) {
  const { state, now, balance, book } = useSkillSwap();
  const [slotId, setSlotId] = useState(initialSlotId);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const offer = state.offers.find((candidate) => candidate.id === offerId);
  const confirmed = state.bookings.find((booking) => booking.id === confirmedId);
  if (!offer) return null;
  const upcoming = offer.slots.filter((slot) => slot.start > now);

  const confirm = () => {
    if (!slotId) {
      setError("Pick a time slot before confirming.");
      return;
    }
    const result = book(offer.id, slotId);
    if (result.ok) {
      setError(null);
      setConfirmedId(result.refId);
    } else {
      setError(result.error);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-foreground bg-card shadow-card">
        {confirmed ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-center gap-2 sm:justify-start">
                <CircleCheck className="size-5 text-success-foreground" aria-hidden />
                Booking confirmed
              </DialogTitle>
              <DialogDescription>
                {confirmed.title} with {confirmed.mentorName}
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-lg border bg-secondary p-4 text-sm">
              <dt className="text-muted-foreground">Booking ID</dt>
              <dd className="font-mono font-semibold" data-testid="confirmation-id">
                {confirmed.id}
              </dd>
              <dt className="text-muted-foreground">When</dt>
              <dd>
                {formatDateTime(confirmed.start)} · {confirmed.durationMinutes} min
              </dd>
              <dt className="text-muted-foreground">Paid</dt>
              <dd>{formatCredits(confirmed.creditCost)}</dd>
              <dt className="text-muted-foreground">New balance</dt>
              <dd>{formatCredits(balance)}</dd>
            </dl>
            <DialogFooter className="gap-2">
              <Button variant="outline" asChild>
                <Link to="/sessions" onClick={onClose}>
                  View My Sessions
                </Link>
              </Button>
              <Button onClick={onClose}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{offer.title}</DialogTitle>
              <DialogDescription>
                with {offer.mentorName} · {offer.durationMinutes} min ·{" "}
                {formatCredits(offer.creditCost)}
              </DialogDescription>
            </DialogHeader>

            <fieldset>
              <legend className="text-sm font-semibold">Pick a time slot</legend>
              {upcoming.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  This offer has no upcoming slots.
                </p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {upcoming.map((slot) => {
                    const taken = slot.bookingId !== null;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={taken}
                        aria-pressed={slot.id === slotId}
                        onClick={() => {
                          setSlotId(slot.id);
                          setError(null);
                        }}
                        className={cn(
                          "cursor-pointer rounded-md border border-input bg-background px-3 py-2 text-left text-sm font-medium hover:border-primary disabled:cursor-not-allowed disabled:opacity-50",
                          slot.id === slotId && "border-primary bg-primary text-primary-foreground",
                        )}
                      >
                        {formatDateTime(slot.start)}
                        {taken && <span className="block text-xs font-normal">Taken</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <p className="text-sm text-muted-foreground">
              Your balance is {formatCredits(balance)}. Booking deducts{" "}
              {formatCredits(offer.creditCost)} right away.
            </p>
            {error && (
              <p
                role="alert"
                className="rounded-md bg-danger-soft px-3 py-2 text-sm font-medium text-danger-soft-foreground"
              >
                {error}
              </p>
            )}
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={onClose}>
                Not now
              </Button>
              <Button onClick={confirm}>Confirm booking</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
