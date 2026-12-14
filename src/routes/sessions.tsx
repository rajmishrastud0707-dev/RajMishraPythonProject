import { createFileRoute, Link } from "@tanstack/react-router";
import { Star } from "lucide-react";

import { CreditChip, EmptyState, PageHeading, StatusBadge } from "@/components/skillswap/ui";
import { Button } from "@/components/ui/button";
import { formatCredits, formatDateTime } from "@/lib/skillswap/format";
import { refundFor } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { Booking } from "@/lib/skillswap/types";

const DESCRIPTION =
  "Your booked, completed and cancelled sessions: cancel for a refund or rate a finished session.";

export const Route = createFileRoute("/sessions")({
  head: () => ({
    meta: [
      { title: "My Sessions — SkillSwap" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "My Sessions — SkillSwap" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SessionsPage,
});

const RATINGS = [1, 2, 3, 4, 5];

function SessionCard({ booking }: { booking: Booking }) {
  const { now, cancel, rate } = useSkillSwap();
  const refund = refundFor(booking, now);
  const fullRefund = refund === booking.creditCost;

  return (
    <li
      data-testid={`session-${booking.id}`}
      className="rounded-xl border-2 bg-card p-4 shadow-card"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-muted-foreground">{booking.id}</p>
          <h3 className="mt-0.5 text-lg font-bold leading-snug">{booking.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            with {booking.mentorName} · {formatDateTime(booking.start)} · {booking.durationMinutes}{" "}
            min
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusBadge status={booking.status} />
          <CreditChip amount={booking.creditCost} />
        </div>
      </div>

      {booking.status === "Booked" && (
        <div className="mt-4 flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {fullRefund
              ? `Cancel now for a full refund of ${formatCredits(refund)}.`
              : `Less than 2 hours to start: cancelling refunds 50%, ${formatCredits(refund)}.`}
          </p>
          <Button variant="outline" className="shrink-0" onClick={() => cancel(booking.id)}>
            Cancel booking
          </Button>
        </div>
      )}

      {booking.status === "Completed" && (
        <div className="mt-4 flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
          {booking.rating === null ? (
            <>
              <p className="text-sm text-muted-foreground">How was it? You can rate once.</p>
              <div className="flex gap-1" role="group" aria-label={`Rate ${booking.id}`}>
                {RATINGS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => rate(booking.id, value)}
                    aria-label={`Rate ${value} out of 5`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-input bg-background font-mono text-sm font-semibold hover:border-primary hover:bg-credit hover:text-credit-foreground"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="inline-flex items-center gap-1 text-sm font-medium">
              <Star className="size-4 fill-credit text-credit" aria-hidden />
              You rated this {booking.rating} out of 5
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function SessionsPage() {
  const { state, activeMember } = useSkillSwap();
  const sessions = state.bookings
    .filter((booking) => booking.learnerId === activeMember.id)
    .toSorted((a, b) => b.start - a.start);
  const active = sessions.filter((booking) => booking.status === "Booked").length;

  return (
    <>
      <PageHeading title="My Sessions">
        Sessions {activeMember.name} booked as a learner. {active} of 3 active bookings in use.
      </PageHeading>
      {sessions.length === 0 ? (
        <EmptyState title="No sessions yet">
          <p>{activeMember.name} hasn't booked anything.</p>
          <Button asChild className="mt-4">
            <Link to="/marketplace">Browse the Marketplace</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {sessions.map((booking) => (
            <SessionCard key={booking.id} booking={booking} />
          ))}
        </ul>
      )}
    </>
  );
}
