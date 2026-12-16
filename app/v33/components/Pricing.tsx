"use client";

import { useEffect, useRef, useState } from "react";
import { SIGNUP } from "../content";
import { MAX, PLANS, best, cost, fitLine, legend, money, overLine, perBooking, SMS_PER_TEXT, ratesText, switches, zones } from "../pricing";
import "./pricing.css";

/* Pricing section: plan cards, the plan finder (slider, answer box, chart), add-ons and terms.
   Every number comes from PLANS through ../pricing.ts (checked by `npm test`). */

// The chart is drawn straight into the <svg> because the zone labels must be measured after layout
// (full label, else the plan name, else nothing). Every string in it comes from PLANS, never from user input.
// ponytail: imperative innerHTML, React never renders inside this svg; go declarative if the chart gains interaction.
function drawChart(svg: SVGSVGElement, x: number) {
  const W = svg.clientWidth, H = 270, L = 44, R = 12, T = 12, B = 28, ymax = 800;
  const sx = (n: number) => L + (n / MAX) * (W - L - R), sy = (c: number) => T + (1 - c / 100 / ymax) * (H - T - B);
  let g = "";
  const Z = zones(PLANS);
  for (const z of Z) {
    const a = z.from, e = z === Z[Z.length - 1] ? MAX : z.to + 1;
    const n = `${z.plan.name} · ${a ? (e === MAX ? a + " and up" : a + " to " + z.to) : "up to " + z.to}`;
    g += `<rect x="${sx(a)}" y="${H - B + 34}" width="${sx(e) - sx(a)}" height="30" fill="${z.plan.zf}"/><text class="zl" data-n="${z.plan.name}" x="${sx(a) + 8}" y="${H - B + 53}" style="fill:${z.plan.zt};font-weight:600">${n}</text>`;
  }
  for (const c of [0, 200, 400, 600, 800]) g += `<line x1="${L}" x2="${W - R}" y1="${sy(c * 100)}" y2="${sy(c * 100)}" stroke="#E7E6E1"/><text x="${L - 8}" y="${sy(c * 100) + 4}" text-anchor="end">$${c}</text>`;
  for (const n of [0, 100, 200, 300, 400, 500, 600]) g += `<text x="${sx(n)}" y="${H - 6}" text-anchor="middle">${n}</text>`;
  for (const w of switches(PLANS)) g += `<line x1="${sx(w.n)}" x2="${sx(w.n)}" y1="${T}" y2="${H - B}" stroke="#C8FF00" stroke-width="2" stroke-dasharray="4 4"/>`;
  for (const p of PLANS) {
    const pts = [0, p.incl, MAX].map((n) => `${sx(n)},${sy(cost(p, n))}`).join(" ");
    g += `<polyline points="${pts}" fill="none" stroke="${p.c}" stroke-width="${p.featured ? 3 : 2}"/><text x="${sx(p.lx)}" y="${sy(cost(p, p.lx)) - 8}" style="fill:${p.c};font-weight:600">${p.name}</text>`;
  }
  const b = best(PLANS, x);
  g += `<line x1="${sx(x)}" x2="${sx(x)}" y1="${T}" y2="${H - B}" stroke="#0A0A0A" stroke-width="1"/><circle cx="${sx(x)}" cy="${sy(cost(b, x))}" r="6" fill="#C8FF00" stroke="#0A0A0A" stroke-width="2"/>`;
  svg.innerHTML = g;
  // Zone labels: full label if it fits its rect (8px padding each side), else the plan name, else nothing.
  // ponytail: a zone too narrow for its name shows colour only; its plan is still named on the card, line and dashed switch.
  for (const t of svg.querySelectorAll<SVGTextElement>(".zl")) {
    const w = +(t.previousElementSibling as Element).getAttribute("width")!;
    if (t.getComputedTextLength() + 16 > w) t.textContent = t.dataset.n!;
    if (t.getComputedTextLength() + 16 > w) t.textContent = "";
  }
}

export default function Pricing() {
  const [x, setX] = useState(120);
  const svgRef = useRef<SVGSVGElement>(null);
  const b = best(PLANS, x), c = cost(b, x);

  useEffect(() => {
    const svg = svgRef.current!;
    let live = true;
    const draw = () => live && drawChart(svg, x);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
    document.fonts?.ready.then(draw); // labels are measured, so re-fit once the web font is in
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [x]);

  return (
    // px-5 at every width (the other sections use md:px-8): the add-on cards need the full 1160px to sit three across.
    <section id="pricing" aria-labelledby="pricing-h" className="mx-auto w-full max-w-[1200px] scroll-mt-20 px-5 py-20 md:py-28">
      <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0A0A0A]/45">Pricing</p>
      <h2 id="pricing-h">
        Booking software priced by the bookings you <em>complete.</em>
      </h2>
      <p className="lead">
        Each plan includes a set number of completed bookings. Past that, extra bookings cost {ratesText(PLANS)} depending on your plan. No percentage of your customer payments.
      </p>
      <p className="fine">All prices in USD, billed monthly.</p>
      <div className="plans" id="plans">
        {PLANS.map((p) => (
          <div key={p.name} className={`plan${p.featured ? " mid" : ""}${p === b ? " on" : ""}`}>
            <div className="top">
              <h3>{p.name}</h3>
              {p.featured && <span className="tag">Most popular</span>}
            </div>
            <p className="pr">
              <b>{money(p.base)}</b>
              <span>/ month</span>
            </p>
            <p className="inc">
              <strong>{p.incl}</strong> completed bookings included
            </p>
            <p className="inc sto">
              <strong>{p.storageGB}</strong> GB photo storage
            </p>
            <p className="inc sto">
              <strong>Unlimited</strong> email notifications
            </p>
            <p className="then">{`Then ${money(p.rate)} per extra booking.`}</p>
            <p className="fit">{fitLine(PLANS, p)}</p>
            <a className="btn" href={SIGNUP}>{`Sign up for ${p.name}`}</a>
          </div>
        ))}
      </div>
      <p className="fine">Need more storage? $0.10 per extra GB a month.</p>

      <div className="fx">
        <h3>Find the right plan for your volume</h3>
        <div className="ctl">
          <label htmlFor="v">Completed bookings a month</label>
          <input id="v" type="range" min={0} max={MAX} step={5} value={x} onChange={(e) => setX(+e.target.value)} />
          <output id="vo" htmlFor="v">{`${x} bookings`}</output>
          <p className="fine" id="over">{overLine(PLANS)}</p>
        </div>
        <div className="ans" id="ans" aria-live="polite">
          <span>Your best plan:</span>
          <b>{`${b.name} · ${money(c)}/mo`}</b>
          {x > 0 && <span>{`Works out to ${perBooking(c, x)} a booking`}</span>}
          <span>{PLANS.filter((p) => p !== b).map((p) => `${p.name} ${money(cost(p, x))}`).join(" · ")}</span>
        </div>
        <svg id="ch" ref={svgRef} role="img" aria-label="Monthly cost of each plan by number of completed bookings" />
        <p className="fine" id="lg">{legend(PLANS)}</p>
      </div>

      <div className="addon">
        <div>
          <h3>AI receptionist add-on</h3>
          <p>Answers calls for your business, 24/7. Pick a monthly bundle of call minutes; unused minutes don&apos;t roll over. Works with any plan and is billed separately.</p>
        </div>
        <div className="mins">
          <div><b>120 minutes</b><span>Fits most Starter businesses</span><strong>$49 / month</strong></div>
          <div><b>1,000 minutes</b><span>For busier Growth and Pro teams</span><strong>$349 / month</strong></div>
          <div><b>Extra minutes</b><span>Past your bundle</span><strong>$0.45 a minute</strong></div>
        </div>
      </div>
      <div className="addon">
        <div>
          <h3>SMS add-on</h3>
          <p>Text reminders and updates from your own local business number. Works with any plan and is billed separately from your plan.</p>
        </div>
        <div className="mins">
          <div><b>Setup</b><span>Your local number + US carrier registration</span><strong>$59 one-time</strong></div>
          <div><b>Monthly</b><span>Keeps your number active</span><strong>$29 / month</strong></div>
          <div><b>Per text</b><span>Per 160-character segment, outgoing only</span><strong>{SMS_PER_TEXT}</strong></div>
          <p className="fine">Longer texts count as 2 or more segments; emoji or accented letters shorten a segment to 70 characters. Incoming texts aren&apos;t charged.</p>
        </div>
      </div>
      <p className="fine">A booking counts once it&apos;s marked completed, however many cleaners worked it; each visit of a recurring clean counts as one. Pending, canceled and no-show bookings don&apos;t count. Going over your included bookings never blocks new bookings.</p>
      <p className="fine">Plans are billed in advance. Extra bookings, minutes, texts and storage are billed at the end of the month they&apos;re used. No contract: cancel anytime, effective at the end of your billing month. Prices exclude sales tax. Card payments go through your own Stripe account, and Stripe&apos;s fee is paid there.</p>
    </section>
  );
}
