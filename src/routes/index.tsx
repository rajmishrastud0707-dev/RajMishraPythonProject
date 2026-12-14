import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { useSkillSwap } from "@/lib/skillswap/store";
import { MAX_ACTIVE_BOOKINGS, STARTING_CREDITS } from "@/lib/skillswap/types";

const TITLE = "SkillSwap — Teach what you know, learn what you don't";
const DESCRIPTION =
  "SkillSwap is a peer skill exchange that runs on time credits: spend them to learn, earn them by teaching.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

const HEADLINE = ["Teach what", "you know.", "Learn what", "you don't."];

function Welcome() {
  const { state, activeMember, balance } = useSkillSwap();
  const active = state.bookings.filter(
    (booking) => booking.learnerId === activeMember.id && booking.status === "Booked",
  ).length;
  const teaching = state.offers.filter((offer) => offer.mentorId === activeMember.id).length;

  const tiles = [
    {
      to: "/marketplace",
      value: `${state.offers.length}`,
      label: "skill offers to browse",
      cta: "Marketplace",
    },
    {
      to: "/wallet",
      value: `${balance}`,
      label: `credits in ${activeMember.name}'s wallet`,
      cta: "Credit Wallet",
    },
    {
      to: "/sessions",
      value: `${active}/${MAX_ACTIVE_BOOKINGS}`,
      label: "active bookings in use",
      cta: "My Sessions",
    },
    {
      to: "/mentor",
      value: `${teaching}`,
      label: `offers ${activeMember.name} teaches`,
      cta: "Mentor Desk",
    },
  ] as const;

  return (
    <section className="flex min-h-[calc(100svh-15rem)] flex-col justify-center gap-10 py-4 md:min-h-[calc(100svh-10rem)] md:py-10">
      <div>
        <p className="animate-rise-in inline-flex flex-wrap rounded-full border-2 border-foreground bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-widest">
          Peer skill exchange · time credits, not money
        </p>
        <h1 className="mt-6 text-[clamp(3.25rem,13vw,9.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight">
          {HEADLINE.map((line, index) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <span
                className="animate-rise-in block"
                style={{ animationDelay: `${120 + index * 110}ms` }}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p
          className="animate-rise-in mt-6 max-w-xl text-lg font-medium md:text-xl"
          style={{ animationDelay: "620ms" }}
        >
          No money changes hands. Every member starts with {STARTING_CREDITS} time credits — spend
          them to learn from a peer, earn them back by teaching.
        </p>
        <div
          className="animate-rise-in mt-8 flex flex-col gap-4 sm:flex-row"
          style={{ animationDelay: "740ms" }}
        >
          <Link
            to="/marketplace"
            className="press inline-flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-primary px-8 text-base font-semibold text-primary-foreground"
          >
            Enter the Marketplace
            <ArrowRight className="size-5" aria-hidden />
          </Link>
          <Link
            to="/mentor"
            className="press inline-flex h-14 items-center justify-center rounded-xl border-2 border-foreground bg-card px-8 text-base font-semibold"
          >
            Open the Mentor Desk
          </Link>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((tile, index) => (
          <li
            key={tile.to}
            className="animate-rise-in"
            style={{ animationDelay: `${860 + index * 90}ms` }}
          >
            <Link
              to={tile.to}
              className="press flex h-full flex-col rounded-xl border-2 border-foreground bg-card p-4"
            >
              <span className="font-display text-4xl font-extrabold md:text-5xl">{tile.value}</span>
              <span className="mt-1 flex-1 text-sm text-muted-foreground">{tile.label}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                {tile.cta}
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
