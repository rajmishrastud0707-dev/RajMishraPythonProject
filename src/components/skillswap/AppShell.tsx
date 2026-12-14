import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  CalendarCheck,
  CircleAlert,
  CircleCheck,
  GraduationCap,
  RotateCcw,
  Store,
  Wallet,
  X,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSkillSwapOptional } from "@/lib/skillswap/store";
import { cn } from "@/lib/utils";

import { NativeSelect } from "./ui";

export const ROLL_NUMBER = "[2601070073]";

const NAV = [
  { to: "/marketplace", label: "Marketplace", short: "Market", icon: Store },
  { to: "/wallet", label: "Credit Wallet", short: "Wallet", icon: Wallet },
  { to: "/sessions", label: "My Sessions", short: "Sessions", icon: CalendarCheck },
  { to: "/mentor", label: "Mentor Desk", short: "Mentor", icon: GraduationCap },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const app = useSkillSwapOptional();

  return (
    <div className="flex min-h-screen flex-col bg-sky-canvas pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b-2 bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6 md:gap-y-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 md:flex">
            <Link to="/" className="flex min-w-0 items-center gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ArrowLeftRight className="size-5" aria-hidden />
              </span>
              <span className="truncate font-display text-xl font-extrabold">SkillSwap</span>
            </Link>
            <p className="shrink-0 rounded-full border-2 border-foreground bg-secondary px-3 py-1 text-xs font-medium">
              Roll No. <span className="font-mono font-semibold">{ROLL_NUMBER}</span>
            </p>
          </div>

          <nav
            aria-label="Main"
            className="hidden items-center gap-1 md:order-last md:flex md:w-full"
          >
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: true }}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                activeProps={{
                  className:
                    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {app && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-end gap-2 md:flex md:items-center">
              <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted-foreground md:flex-row md:items-center md:gap-2">
                <span className="whitespace-nowrap">Demo Member</span>
                <NativeSelect
                  value={app.activeMember.id}
                  onChange={(event) => app.switchMember(event.target.value)}
                  className="md:w-36"
                >
                  {app.state.members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </NativeSelect>
              </label>
              <p
                className="flex h-10 shrink-0 items-center rounded-md border-2 border-foreground bg-secondary px-3 font-mono text-sm font-semibold text-foreground"
                data-testid="header-balance"
              >
                {app.balance} cr
              </p>
              <Button variant="outline" className="h-10 shrink-0" onClick={app.resetDemo}>
                <RotateCcw aria-hidden />
                Reset Demo
              </Button>
            </div>
          )}
        </div>

        {app?.banner && (
          <div
            role={app.banner.kind === "error" ? "alert" : "status"}
            className={cn(
              "border-t-2",
              app.banner.kind === "error"
                ? "bg-danger-soft text-danger-soft-foreground"
                : "bg-success text-success-foreground",
            )}
          >
            <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 px-4 py-2.5 text-sm font-medium">
              {app.banner.kind === "error" ? (
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : (
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
              )}
              <p className="min-w-0">{app.banner.message}</p>
              <button
                type="button"
                onClick={app.dismissBanner}
                className="shrink-0 cursor-pointer rounded p-0.5 hover:bg-foreground/10"
                aria-label="Dismiss message"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {app ? (
          children
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">Loading your demo…</p>
        )}
      </main>

      <nav
        aria-label="Main (mobile)"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t-2 bg-card md:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: true }}
            aria-label={item.label}
            className="flex flex-col items-center gap-1 px-1 py-2.5 text-xs font-medium text-muted-foreground"
            activeProps={{ className: "bg-accent font-bold text-foreground" }}
          >
            <item.icon className="size-5" aria-hidden />
            {item.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
