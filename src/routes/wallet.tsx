import { createFileRoute } from "@tanstack/react-router";

import { EmptyState, PageHeading } from "@/components/skillswap/ui";
import { formatDateTime, formatSigned } from "@/lib/skillswap/format";
import { useSkillSwap } from "@/lib/skillswap/store";
import { STARTING_CREDITS } from "@/lib/skillswap/types";
import type { LedgerEntry } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

const DESCRIPTION = "See your time-credit balance and every booking, refund and earning behind it.";

export const Route = createFileRoute("/wallet")({
  head: () => ({
    meta: [
      { title: "Credit Wallet — SkillSwap" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Credit Wallet — SkillSwap" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WalletPage,
});

const TYPE_LABEL: Record<LedgerEntry["type"], string> = {
  booking: "Booking",
  refund: "Refund",
  earning: "Earning",
};

function total(entries: LedgerEntry[], type: LedgerEntry["type"]): number {
  return entries
    .filter((entry) => entry.type === type)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

function WalletPage() {
  const { state, activeMember, balance } = useSkillSwap();
  const entries = state.ledger
    .filter((entry) => entry.memberId === activeMember.id)
    .toSorted((a, b) => b.date - a.date);
  const summary = [
    { label: "Starting credits", value: `${STARTING_CREDITS}` },
    { label: "Spent on bookings", value: formatSigned(total(entries, "booking")) },
    { label: "Refunds", value: formatSigned(total(entries, "refund")) },
    { label: "Earned teaching", value: formatSigned(total(entries, "earning")) },
  ];

  return (
    <>
      <PageHeading title="Credit Wallet">
        {activeMember.name}'s balance is the {STARTING_CREDITS} starting credits plus every ledger
        entry below.
      </PageHeading>

      <section className="grid gap-4 rounded-xl border-2 bg-card p-5 shadow-card md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
        <div>
          <p className="text-sm font-medium opacity-80">Current balance</p>
          <p className="font-display text-5xl font-extrabold" data-testid="wallet-balance">
            {balance}
            <span className="ml-2 text-lg font-semibold opacity-80">credits</span>
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label} className="rounded-lg border bg-secondary px-3 py-2">
              <dt className="text-xs opacity-80">{item.label}</dt>
              <dd className="font-mono text-lg font-semibold">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <h2 className="mb-3 mt-8 text-xl font-bold">Ledger</h2>
      {entries.length === 0 ? (
        <EmptyState title="No ledger entries yet">
          Book a session in the Marketplace or teach one from the Mentor Desk and it will show up
          here.
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border-2 bg-card shadow-card">
          <div className="hidden grid-cols-[11rem_6rem_6rem_minmax(0,1fr)_5rem] gap-4 border-b-2 bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
            <span>Date</span>
            <span>Type</span>
            <span>Booking ID</span>
            <span>Details</span>
            <span className="text-right">Amount</span>
          </div>
          <ul data-testid="ledger">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-b px-4 py-3 text-sm last:border-b-0 md:grid-cols-[11rem_6rem_6rem_minmax(0,1fr)_5rem] md:items-center"
              >
                <span className="text-muted-foreground max-md:order-3 max-md:text-xs">
                  {formatDateTime(entry.date)}
                </span>
                <span className="font-semibold max-md:order-1">{TYPE_LABEL[entry.type]}</span>
                <span className="font-mono text-xs max-md:order-4 max-md:text-right">
                  {entry.bookingId}
                </span>
                <span className="min-w-0 text-muted-foreground max-md:order-5 max-md:col-span-2">
                  {entry.note}
                </span>
                <span
                  className={cn(
                    "text-right font-mono font-semibold max-md:order-2",
                    entry.amount < 0 ? "text-danger-soft-foreground" : "text-success-foreground",
                  )}
                >
                  {formatSigned(entry.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
