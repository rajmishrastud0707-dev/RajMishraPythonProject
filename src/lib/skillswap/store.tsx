import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import {
  balanceOf,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  rateBooking,
  type OfferInput,
  type RuleResult,
} from "./rules";
import { createSeedState } from "./seed";
import { appStateSchema, type AppState, type Member } from "./types";

const STORAGE_KEY = "skillswap:v1";

export type Banner = { kind: "success" | "error"; message: string };

type SkillSwap = {
  state: AppState;
  /** The current time, refreshed on a timer and on every action. */
  now: number;
  activeMember: Member;
  balance: number;
  banner: Banner | null;
  notify: (banner: Banner) => void;
  dismissBanner: () => void;
  switchMember: (memberId: string) => void;
  resetDemo: () => void;
  book: (offerId: string, slotId: string) => RuleResult;
  cancel: (bookingId: string) => RuleResult;
  complete: (bookingId: string) => RuleResult;
  rate: (bookingId: string, rating: number) => RuleResult;
  addOffer: (input: Omit<OfferInput, "mentorId">) => RuleResult;
};

const SkillSwapContext = createContext<SkillSwap | null>(null);

function load(now: number): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = appStateSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    }
  } catch {
    return createSeedState(now);
  }
  return createSeedState(now);
}

function save(state: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage is blocked or full: the demo keeps working in memory for this visit.
  }
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [now, setNow] = useState(0);
  const [banner, setBanner] = useState<Banner | null>(null);

  // localStorage exists only in the browser, so the saved demo loads after the first render.
  useEffect(() => {
    const started = Date.now();
    const loaded = load(started);
    setState(loaded);
    setNow(started);
    save(loaded);
    const timer = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeMember = state?.members.find((member) => member.id === state.activeMemberId);
  if (!state || !activeMember) {
    return <SkillSwapContext.Provider value={null}>{children}</SkillSwapContext.Provider>;
  }

  const apply = (rule: (current: AppState, at: number) => RuleResult): RuleResult => {
    const at = Date.now();
    setNow(at);
    const result = rule(state, at);
    if (result.ok) {
      setState(result.state);
      save(result.state);
      setBanner({ kind: "success", message: result.message });
    } else {
      setBanner({ kind: "error", message: result.error });
    }
    return result;
  };

  const memberId = activeMember.id;
  const value: SkillSwap = {
    state,
    now,
    activeMember,
    balance: balanceOf(state, memberId),
    banner,
    notify: setBanner,
    dismissBanner: () => setBanner(null),
    switchMember: (nextId) => {
      if (!state.members.some((member) => member.id === nextId)) return;
      const next = { ...state, activeMemberId: nextId };
      setState(next);
      save(next);
      setNow(Date.now());
      setBanner(null);
    },
    resetDemo: () => {
      const at = Date.now();
      const seeded = createSeedState(at);
      setState(seeded);
      save(seeded);
      setNow(at);
      setBanner({
        kind: "success",
        message: "Demo reset. The original sample data is back and your changes were cleared.",
      });
    },
    book: (offerId, slotId) =>
      apply((current, at) => bookSlot(current, { learnerId: memberId, offerId, slotId }, at)),
    cancel: (bookingId) =>
      apply((current, at) => cancelBooking(current, { bookingId, memberId }, at)),
    complete: (bookingId) =>
      apply((current, at) => completeBooking(current, { bookingId, mentorId: memberId }, at)),
    rate: (bookingId, rating) =>
      apply((current) => rateBooking(current, { bookingId, memberId, rating })),
    addOffer: (input) =>
      apply((current, at) => createOffer(current, { ...input, mentorId: memberId }, at)),
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

/** Null until the saved demo has loaded in the browser. */
export function useSkillSwapOptional(): SkillSwap | null {
  return useContext(SkillSwapContext);
}

export function useSkillSwap(): SkillSwap {
  const value = useContext(SkillSwapContext);
  if (!value) throw new Error("useSkillSwap needs the loaded SkillSwapProvider above it");
  return value;
}
