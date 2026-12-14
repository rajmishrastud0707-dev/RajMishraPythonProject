import { Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/skillswap/format";
import { useSkillSwap } from "@/lib/skillswap/store";
import { CATEGORIES, LEVELS } from "@/lib/skillswap/types";

import { NativeSelect } from "./ui";

const labelClass = "flex flex-col gap-1 text-xs font-medium text-muted-foreground";

export function OfferForm() {
  const { addOffer } = useSkillSwap();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [duration, setDuration] = useState("60");
  const [cost, setCost] = useState("2");
  const [slotDraft, setSlotDraft] = useState("");
  const [slots, setSlots] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addSlot = () => {
    const start = new Date(slotDraft).getTime();
    if (!slotDraft || !Number.isFinite(start)) {
      setError("Choose a date and time for the slot first.");
    } else if (start <= Date.now()) {
      setError("That time has already passed. Slots must be in the future.");
    } else if (slots.includes(start)) {
      setError("You already added that time slot.");
    } else {
      setSlots([...slots, start].toSorted((a, b) => a - b));
      setSlotDraft("");
      setError(null);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = addOffer({
      title,
      category,
      level,
      durationMinutes: Number(duration),
      creditCost: cost.trim() === "" ? Number.NaN : Number(cost),
      slotStarts: slots,
    });
    if (result.ok) {
      setTitle("");
      setCategory("");
      setLevel("");
      setDuration("60");
      setCost("2");
      setSlots([]);
      setError(null);
    } else {
      setError(result.error);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-3 rounded-xl border-2 bg-card p-4 shadow-card sm:grid-cols-2"
    >
      <label className={`${labelClass} sm:col-span-2`}>
        Title
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Intro to Watercolour"
          className="h-10 bg-card text-foreground"
        />
      </label>
      <label className={labelClass}>
        Category
        <NativeSelect value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </NativeSelect>
      </label>
      <label className={labelClass}>
        Level
        <NativeSelect value={level} onChange={(event) => setLevel(event.target.value)}>
          <option value="">Choose a level</option>
          {LEVELS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </NativeSelect>
      </label>
      <label className={labelClass} htmlFor="offer-duration">
        Duration
        <NativeSelect
          id="offer-duration"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
        >
          <option value="30">30 minutes</option>
          <option value="60">60 minutes</option>
        </NativeSelect>
      </label>
      <label className={labelClass}>
        Credit cost (1 to 5)
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          max={5}
          step={1}
          value={cost}
          onChange={(event) => setCost(event.target.value)}
          className="h-10 bg-card text-foreground"
        />
      </label>

      <div className="sm:col-span-2">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <label className={labelClass}>
            Time slot
            <Input
              type="datetime-local"
              value={slotDraft}
              onChange={(event) => setSlotDraft(event.target.value)}
              className="h-10 bg-card text-foreground"
            />
          </label>
          <Button type="button" variant="outline" className="h-10" onClick={addSlot}>
            <Plus aria-hidden />
            Add slot
          </Button>
        </div>
        {slots.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            No slots added yet. An offer needs at least one future slot.
          </p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Added time slots">
            {slots.map((start) => (
              <li
                key={start}
                className="inline-flex items-center gap-1 rounded-md bg-accent py-1 pl-2 pr-1 text-xs font-medium text-accent-foreground"
              >
                {formatDateTime(start)}
                <button
                  type="button"
                  onClick={() => setSlots(slots.filter((item) => item !== start))}
                  aria-label={`Remove slot ${formatDateTime(start)}`}
                  className="cursor-pointer rounded p-0.5 hover:bg-foreground/10"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md bg-danger-soft px-3 py-2 text-sm font-medium text-danger-soft-foreground sm:col-span-2"
        >
          {error}
        </p>
      )}
      <Button type="submit" className="sm:col-span-2">
        Create offer
      </Button>
    </form>
  );
}
