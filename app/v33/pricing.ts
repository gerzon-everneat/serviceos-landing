/* Pricing: the only place prices live. Money in integer cents.
   Pure (no DOM, no imports) so `npm test` (scripts/pricing-check.mjs) can load it directly in Node. */

export type PlanCore = { name: string; base: number; incl: number; rate: number };
export type Plan = PlanCore & {
  storageGB: number; // photo storage included, in GB
  featured: boolean;
  c: string; // chart line colour
  zf: string; // zone-bar fill
  zt: string; // zone-bar text
  lx: number; // x (bookings) where the chart line is labelled
};

export const PLANS: Plan[] = [
  { name: "Starter", base: 9900, incl: 100, rate: 120, storageGB: 10, featured: false, c: "#8A8A80", zf: "#F1F0EB", zt: "#0A0A0A", lx: 10 },
  { name: "Growth", base: 19900, incl: 250, rate: 75, storageGB: 25, featured: true, c: "#0A0A0A", zf: "#0A0A0A", zt: "#fff", lx: 10 },
  { name: "Pro", base: 39900, incl: 500, rate: 50, storageGB: 50, featured: false, c: "#5E7D00", zf: "#C8FF00", zt: "#0A0A0A", lx: 230 },
];

export const MAX = 600;
// SMS add-on, per outgoing 160-character segment. Set to cover the more expensive provider
// (Twilio ~$0.0125 a segment; Telnyx ~$0.009), so it holds 50%+ margin on either.
export const SMS_PER_TEXT = "$0.025";

export const cost = (p: PlanCore, n: number) => p.base + Math.max(0, n - p.incl) * p.rate; // cents

// Cheapest plan at n. Tie rule: on an exact tie the lower-priced plan wins
// (the one the visitor is already on), so a plan only takes over once it is strictly cheaper.
export const best = <T extends PlanCore>(P: T[], n: number): T =>
  [...P].sort((a, b) => a.base - b.base).reduce((a, p) => (cost(p, n) < cost(a, n) ? p : a));

// Every n in 0..MAX where the cheapest plan changes: n is the first booking count the new plan is best.
export function switches<T extends PlanCore>(P: T[]) {
  const s: { n: number; from: T; to: T }[] = [];
  let cur = best(P, 0);
  for (let n = 1; n <= MAX; n++) {
    const b = best(P, n);
    if (b !== cur) {
      s.push({ n, from: cur, to: b });
      cur = b;
    }
  }
  return s;
}

// Zones: [{plan,from,to}] covering 0..MAX, built from the switch points.
export function zones<T extends PlanCore>(P: T[]) {
  const z: { plan: T; from: number; to: number }[] = [{ plan: best(P, 0), from: 0, to: MAX }];
  for (const w of switches(P)) {
    z[z.length - 1].to = w.n - 1;
    z.push({ plan: w.to, from: w.n, to: MAX });
  }
  return z;
}

export const money = (c: number) => "$" + (c % 100 ? (c / 100).toFixed(2) : c / 100);

// Cost per completed booking, to the nearest cent; null at 0 bookings (no divide by zero).
export const perBooking = (c: number, n: number) => (n ? "$" + (Math.round(c / n) / 100).toFixed(2) : null);

// Card line for a plan. ponytail: uses the plan's first zone only; a plan best in two separate ranges would need more copy.
export function fitLine<T extends PlanCore>(P: T[], p: T) {
  const z = zones(P),
    i = z.findIndex((x) => x.plan === p);
  if (i < 0) return "Never the lowest cost at these prices, at any volume.";
  if (i < z.length - 1) return `Tip: from ${z[i + 1].from} bookings a month, ${z[i + 1].plan.name} costs less.`;
  return z[i].from ? `Lowest cost from ${z[i].from} bookings a month.` : "Lowest cost at every volume.";
}

// Text legend for the chart, from the same zones as the bar.
export const legend = <T extends PlanCore>(P: T[]) =>
  zones(P)
    .map((z, i, Z) => `${z.plan.name}: ${Z.length < 2 ? "any volume" : !i ? "up to " + z.to : i === Z.length - 1 ? z.from + "+" : z.from + "–" + z.to}`)
    .join(" · ");

// Line under the slider. ponytail: names the cheapest plan at MAX; if a plan with a higher rate won at MAX it would lose again further out, add a search past MAX then.
export const overLine = <T extends PlanCore>(P: T[]) => {
  const b = best(P, MAX);
  return `Over ${MAX} a month? ${b.name} at ${money(b.rate)} per extra booking.`;
};

// "$1.20, $0.75 or $0.50": the lead sentence's rates, from the plans so the copy can't drift.
export const ratesText = <T extends PlanCore>(P: T[]) =>
  P.map((p) => money(p.rate))
    .join(", ")
    .replace(/, ([^,]*)$/, " or $1");
