export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);

export function localTime(at: string) {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(at);
  return new Date(hasZone ? at : `${at}Z`).toLocaleTimeString();
}

export const shortKey = (k: string) => (k.length > 18 ? `${k.slice(0, 10)}…${k.slice(-6)}` : k);

export const show = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));