import { createFileRoute } from "@tanstack/react-router";

import { OfferForm } from "@/components/skillswap/OfferForm";
import { CreditChip, EmptyState, PageHeading, StatusBadge } from "@/components/skillswap/ui";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRating } from "@/lib/skillswap/format";
import { openSlots } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";

const DESCRIPTION =
  "Create skill offers, see who booked your sessions and mark them completed to earn credits.";

export const Route = createFileRoute("/mentor")({
  head: () => ({
    meta: [
      { title: "Mentor Desk — SkillSwap" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Mentor Desk — SkillSwap" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MentorDesk,
});

function MentorDesk() {
  const { state, now, activeMember, complete } = useSkillSwap();
  const offers = state.offers.filter((offer) => offer.mentorId === activeMember.id);
  const bookings = state.bookings
    .filter((booking) => booking.mentorId === activeMember.id)
    .toSorted((a, b) => a.start - b.start);

  return (
    <>
      <PageHeading title="Mentor Desk">
        Teach as {activeMember.name}: publish offers and mark sessions completed to earn credits.
      </PageHeading>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-xl font-bold">Create an offer</h2>
            <OfferForm />
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Your offers</h2>
            {offers.length === 0 ? (
              <EmptyState title="No offers yet">
                Fill in the form above to publish your first offer.
              </EmptyState>
            ) : (
              <ul className="space-y-2">
                {offers.map((offer) => {
                  const open = openSlots(offer, now).length;
                  return (
                    <li
                      key={offer.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border bg-card px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{offer.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {offer.category} · {offer.level} · {offer.durationMinutes} min ·{" "}
                          {formatRating(offer.averageRating, offer.ratingCount)} ·{" "}
                          {open === 0 ? "Fully Booked" : `${open} open`}
                        </p>
                      </div>
                      <CreditChip amount={offer.creditCost} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <section>
          <h2 className="mb-3 text-xl font-bold">Bookings on your offers</h2>
          {bookings.length === 0 ? (
            <EmptyState title="No bookings yet">
              When a learner books one of your slots it appears here, earliest first.
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {bookings.map((booking) => {
                const started = now >= booking.start;
                return (
                  <li
                    key={booking.id}
                    data-testid={`mentor-booking-${booking.id}`}
                    className="rounded-xl border-2 bg-card p-4 shadow-card"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-muted-foreground">
                          {booking.id}
                        </p>
                        <h3 className="mt-0.5 font-bold leading-snug">{booking.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Learner: {booking.learnerName} · {formatDateTime(booking.start)} ·{" "}
                          {booking.durationMinutes} min
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={booking.status} />
                        <CreditChip amount={booking.creditCost} />
                      </div>
                    </div>
                    {booking.status === "Booked" && (
                      <div className="mt-3 flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                          {started
                            ? "This session has started. Mark it completed to earn the credits."
                            : "You can mark this completed after its start time."}
                        </p>
                        <Button
                          className="shrink-0"
                          disabled={!started}
                          onClick={() => complete(booking.id)}
                        >
                          Mark completed
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
