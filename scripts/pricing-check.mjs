// Self-check for the pricing math. Loads the SAME module the page runs (app/v33/pricing.ts).
// Run: npm test   (Node 22.18+ strips the TypeScript types natively; no test framework.)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLANS, MAX, cost, best, switches, zones, fitLine, money, perBooking, legend, overLine, ratesText, SMS_PER_TEXT } from "../app/v33/pricing.ts";

const plan = (name, base, incl, rate) => ({ name, base, incl, rate });
let n = 0;
const t = (name, fn) => { n++; try { fn(); console.log("ok  ", name); } catch (e) { console.log("FAIL", name, "-", e.message); process.exitCode = 1; } };
const sw = (P) => switches(P).map((w) => `${w.n} ${w.from.name}->${w.to.name}`);

// Old meeting config: all rates $1, Growth incl 150. Growth never wins, which keeps the "never cheapest" path covered.
const cur = [plan("Starter", 9900, 100, 100), plan("Growth", 19900, 150, 100), plan("Pro", 39900, 500, 100)];
t("meeting: best(120)=Starter $119", () => { const b = best(cur, 120); assert.equal(b.name, "Starter"); assert.equal(cost(b, 120), 11900); });
t("meeting: best(305)=Starter $304", () => { const b = best(cur, 305); assert.equal(b.name, "Starter"); assert.equal(cost(b, 305), 30400); });
t("meeting: Growth never best 0..600", () => { for (let n = 0; n <= 600; n++) assert.notEqual(best(cur, n).name, "Growth", `n=${n}`); });
t("meeting: tie at 400 keeps Starter", () => { assert.equal(cost(cur[0], 400), cost(cur[2], 400)); assert.equal(best(cur, 400).name, "Starter"); });
t("meeting: switch points = [401 Starter->Pro]", () => assert.deepEqual(sw(cur), ["401 Starter->Pro"]));
t("meeting: card lines", () => assert.deepEqual(cur.map((p) => fitLine(cur, p)), ["Tip: from 401 bookings a month, Pro costs less.", "Never the lowest cost at these prices, at any volume.", "Lowest cost from 401 bookings a month."]));
t("meeting: legend + over-600 line", () => { assert.equal(legend(cur), "Starter: up to 400 · Pro: 401+"); assert.equal(overLine(cur), "Over 600 a month? Pro at $1 per extra booking."); });

// booking-fe #1659 approved prices = the page's own config. Hand-written here on purpose: a changed price in PLANS must fail.
const iss = [plan("Starter", 9900, 100, 120), plan("Growth", 19900, 250, 75), plan("Pro", 39900, 500, 50)];
t("page PLANS = #1659 (base/incl/rate)", () => assert.deepEqual(PLANS.map((p) => plan(p.name, p.base, p.incl, p.rate)), iss));
t("page PLANS storage = Starter 10, Growth 25, Pro 50 GB", () => assert.deepEqual(PLANS.map((p) => [p.name, p.storageGB]), [["Starter", 10], ["Growth", 25], ["Pro", 50]]));
t("page PLANS: only Growth is featured; money is integer cents", () => { assert.deepEqual(PLANS.map((p) => p.featured), [false, true, false]); PLANS.forEach((p) => [p.base, p.incl, p.rate].forEach((v) => assert.ok(Number.isInteger(v), `${p.name} ${v}`))); });
t("slider max = 600", () => assert.equal(MAX, 600));

// Everything below runs on the page's real PLANS, so a wrong rate there goes red here.
const [S, G, P] = PLANS;
t("#1659: exact totals", () => {
  for (const [p, n, c] of [[S,100,9900],[S,101,10020],[S,183,19860],[S,184,19980],[G,250,19900],[G,251,19975],[G,500,38650],[P,500,39900],[P,501,39950],[G,550,42400],[P,550,42400],[P,551,42450],[G,551,42475]])
    assert.equal(cost(p, n), c, `${p.name} ${n}`);
});
t("#1659: tie at 550 keeps Growth, 551 Pro", () => { assert.equal(best(PLANS, 550).name, "Growth"); assert.equal(best(PLANS, 551).name, "Pro"); });
t("#1659: switches [184 Starter->Growth, 551 Growth->Pro]", () => assert.deepEqual(sw(PLANS), ["184 Starter->Growth", "551 Growth->Pro"]));
t("#1659: zones cover 0..600 with no gap", () => assert.deepEqual(zones(PLANS).map((z) => [z.plan.name, z.from, z.to]), [["Starter", 0, 183], ["Growth", 184, 550], ["Pro", 551, 600]]));
t("#1659: card lines (hand-written)", () => assert.deepEqual(PLANS.map((p) => fitLine(PLANS, p)), ["Tip: from 184 bookings a month, Growth costs less.", "Tip: from 551 bookings a month, Pro costs less.", "Lowest cost from 551 bookings a month."]));
t("#1659: legend (hand-written) and built from switches()", () => { assert.equal(legend(PLANS), "Starter: up to 183 · Growth: 184–550 · Pro: 551+"); const W = switches(PLANS); assert.equal(legend(PLANS), `${W[0].from.name}: up to ${W[0].n - 1} · ${W[1].from.name}: ${W[0].n}–${W[1].n - 1} · ${W[1].to.name}: ${W[1].n}+`); });
t("#1659: over-600 line (hand-written)", () => assert.equal(overLine(PLANS), "Over 600 a month? Pro at $0.50 per extra booking."));
t("one plan only: legend says any volume, card says every volume", () => { const one = [PLANS[0]]; assert.equal(legend(one), "Starter: any volume"); assert.equal(fitLine(one, one[0]), "Lowest cost at every volume."); });
t("#1659: box at 250 = Growth $199, $0.80 a booking", () => { const b = best(PLANS, 250); assert.equal(b.name, "Growth"); assert.equal(money(cost(b, 250)), "$199"); assert.equal(perBooking(cost(b, 250), 250), "$0.80"); assert.equal(money(cost(S, 250)), "$279"); assert.equal(money(cost(P, 250)), "$399"); });
t("lead rates = $1.20, $0.75 or $0.50", () => assert.equal(ratesText(PLANS), "$1.20, $0.75 or $0.50"));
t("card prices and rates as shown", () => assert.deepEqual(PLANS.map((p) => [money(p.base), p.incl, money(p.rate)]), [["$99", 100, "$1.20"], ["$199", 250, "$0.75"], ["$399", 500, "$0.50"]]));

// Finder box at the acceptance points: [bookings, best plan, total, per booking, other plans].
t("finder at 0, 120, 183, 184, 300, 550, 551, 600 (hand-written)", () => {
  for (const [n, name, total, per, others] of [
    [0, "Starter", "$99", null, "Growth $199 · Pro $399"],
    [120, "Starter", "$123", "$1.03", "Growth $199 · Pro $399"],
    [183, "Starter", "$198.60", "$1.09", "Growth $199 · Pro $399"],
    [184, "Growth", "$199", "$1.08", "Starter $199.80 · Pro $399"],
    [300, "Growth", "$236.50", "$0.79", "Starter $339 · Pro $399"],
    [550, "Growth", "$424", "$0.77", "Starter $639 · Pro $424"],
    [551, "Pro", "$424.50", "$0.77", "Starter $640.20 · Growth $424.75"],
    [600, "Pro", "$449", "$0.75", "Starter $699 · Growth $461.50"],
  ]) {
    const b = best(PLANS, n), c = cost(b, n);
    assert.deepEqual([b.name, money(c), perBooking(c, n), PLANS.filter((p) => p !== b).map((p) => `${p.name} ${money(cost(p, n))}`).join(" · ")], [name, total, per, others], `n=${n}`);
  }
});

t("perBooking: 600 -> $0.83, 120 -> $0.99, 305 -> $1.00 (rounds, not floors), 0 -> null", () => {
  assert.equal(perBooking(cost(best(cur, 305), 305), 305), "$1.00");
  assert.equal(perBooking(cost(best(cur, 600), 600), 600), "$0.83");
  assert.equal(perBooking(cost(best(cur, 120), 120), 120), "$0.99");
  assert.equal(perBooking(9900, 0), null);
});

t("SMS per text is $0.025 and the card renders it", () => {
  assert.equal(SMS_PER_TEXT, "$0.025");
  const src = readFileSync(new URL("../app/v33/components/Pricing.tsx", import.meta.url), "utf8");
  assert.match(src, /<b>Per text<\/b>.*<strong>\{SMS_PER_TEXT\}<\/strong>/);
});

console.log(process.exitCode ? "\nFAILED" : `\nall ${n} checks passed`);
