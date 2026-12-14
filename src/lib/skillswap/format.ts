export function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(ms);
}

export function formatCredits(amount: number): string {
  return `${amount} ${Math.abs(amount) === 1 ? "credit" : "credits"}`;
}

export function formatSigned(amount: number): string {
  return amount > 0 ? `+${amount}` : `${amount}`;
}

export function formatRating(average: number, count: number): string {
  return count === 0 ? "No ratings yet" : `${average.toFixed(1)} (${count})`;
}
