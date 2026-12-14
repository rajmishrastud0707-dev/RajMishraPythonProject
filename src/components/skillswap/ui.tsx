import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { Booking } from "@/lib/skillswap/types";

export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed bg-card/70 px-5 py-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      <div className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export function CreditChip({ amount, className }: { amount: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full bg-credit px-2.5 py-0.5 font-mono text-xs font-semibold text-credit-foreground",
        className,
      )}
    >
      {amount} cr
    </span>
  );
}

const STATUS_STYLE: Record<Booking["status"], string> = {
  Booked: "border border-foreground bg-success text-success-foreground",
  Completed: "bg-primary text-primary-foreground",
  Cancelled: "border border-destructive bg-danger-soft text-danger-soft-foreground line-through",
};

export function StatusBadge({ status }: { status: Booking["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLE[status],
      )}
    >
      {status}
    </span>
  );
}
