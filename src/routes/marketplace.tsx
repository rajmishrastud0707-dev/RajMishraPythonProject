import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { BookingDialog } from "@/components/skillswap/BookingDialog";
import { OfferCard } from "@/components/skillswap/OfferCard";
import { EmptyState, NativeSelect, PageHeading } from "@/components/skillswap/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSkillSwap } from "@/lib/skillswap/store";
import { CATEGORIES, LEVELS } from "@/lib/skillswap/types";
import type { Offer } from "@/lib/skillswap/types";

type MarketSearch = { q?: string; category?: string; level?: string; sort?: string };
const SEARCH_KEYS = ["q", "category", "level", "sort"] as const;

const SORTS = [
  { value: "rating", label: "Top rated" },
  { value: "cost-asc", label: "Credit cost: low to high" },
  { value: "cost-desc", label: "Credit cost: high to low" },
];

export const Route = createFileRoute("/marketplace")({
  validateSearch: (search: Record<string, unknown>): MarketSearch => {
    const result: MarketSearch = {};
    for (const key of SEARCH_KEYS) {
      const value = search[key];
      if (typeof value === "string" && value) result[key] = value;
      else if (typeof value === "number") result[key] = String(value);
    }
    return result;
  },
  head: () => ({
    meta: [
      { title: "Marketplace — SkillSwap" },
      {
        name: "description",
        content:
          "Browse peer skill offers, filter by category and level, and book a session with time credits.",
      },
      { property: "og:title", content: "Marketplace — SkillSwap" },
      {
        property: "og:description",
        content:
          "Browse peer skill offers, filter by category and level, and book a session with time credits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Marketplace,
});

function sortOffers(offers: Offer[], sort: string): Offer[] {
  if (sort === "cost-asc") return offers.toSorted((a, b) => a.creditCost - b.creditCost);
  if (sort === "cost-desc") return offers.toSorted((a, b) => b.creditCost - a.creditCost);
  return offers.toSorted((a, b) => b.averageRating - a.averageRating);
}

function Marketplace() {
  const { state, now, activeMember, notify } = useSkillSwap();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [target, setTarget] = useState<{ offerId: string; slotId: string | null } | null>(null);

  const setParam = (key: keyof MarketSearch, value: string) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => {
        const next = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
    });
  };

  const query = (search.q ?? "").trim().toLowerCase();
  const categories = [...new Set([...CATEGORIES, ...state.offers.map((offer) => offer.category)])];
  const filtered = state.offers.filter(
    (offer) =>
      (!query ||
        offer.title.toLowerCase().includes(query) ||
        offer.mentorName.toLowerCase().includes(query)) &&
      (!search.category || offer.category === search.category) &&
      (!search.level || offer.level === search.level),
  );
  const offers = sortOffers(filtered, search.sort ?? "rating");
  const hasFilters = Boolean(search.q || search.category || search.level);

  const startBooking = (offer: Offer, slotId: string | null) => {
    if (offer.mentorId === activeMember.id) {
      notify({
        kind: "error",
        message: `"${offer.title}" is your own offer, so you can't book it. Switch to another demo member to book it.`,
      });
      return;
    }
    setTarget({ offerId: offer.id, slotId });
  };

  return (
    <>
      <PageHeading title="Skill Marketplace">
        Spend time credits to learn from a peer. You are browsing as {activeMember.name}.
      </PageHeading>

      <div className="grid gap-3 rounded-xl border-2 bg-card p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground sm:col-span-2 lg:col-span-1">
          Search
          <span className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={search.q ?? ""}
              onChange={(event) => setParam("q", event.target.value)}
              placeholder="Title or mentor name"
              className="h-10 bg-card pl-9 text-foreground"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Category
          <NativeSelect
            value={search.category ?? ""}
            onChange={(event) => setParam("category", event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Level
          <NativeSelect
            value={search.level ?? ""}
            onChange={(event) => setParam("level", event.target.value)}
          >
            <option value="">All levels</option>
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
          Sort by
          <NativeSelect
            value={search.sort ?? "rating"}
            onChange={(event) =>
              setParam("sort", event.target.value === "rating" ? "" : event.target.value)
            }
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </NativeSelect>
        </label>
      </div>

      <p className="mt-4 text-sm text-muted-foreground" data-testid="result-count">
        {offers.length} {offers.length === 1 ? "offer" : "offers"}
      </p>

      {offers.length === 0 ? (
        <div className="mt-3">
          <EmptyState title="No offers match">
            <p>Try a different search, category or level.</p>
            {hasFilters && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => void navigate({ to: ".", search: {}, replace: true })}
              >
                Clear filters
              </Button>
            )}
          </EmptyState>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              now={now}
              isOwn={offer.mentorId === activeMember.id}
              onBook={(slotId) => startBooking(offer, slotId)}
            />
          ))}
        </div>
      )}

      {target && (
        <BookingDialog
          key={`${target.offerId}-${target.slotId ?? "none"}`}
          offerId={target.offerId}
          initialSlotId={target.slotId}
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
}
