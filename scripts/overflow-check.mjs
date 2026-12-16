// No horizontal scroll at any width, nothing in #pricing past the viewport.
// Usage: PUPPETEER_PATH=<dir with node_modules/puppeteer-core> node scripts/overflow-check.mjs [url] [shotDir]
// Needs `next start` running. Chrome path from CHROME or the default Windows install.
import { createRequire } from "node:module";
const require = createRequire((process.env.PUPPETEER_PATH || ".") + "/");
const puppeteer = require("puppeteer-core");
const url = process.argv[2] || "http://localhost:3000/";
const shots = process.argv[3];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
let fail = 0;
try {
  const page = await browser.newPage();
  for (const w of [320, 360, 390, 768, 1280, 1440]) {
    await page.setViewport({ width: w, height: 900 });
    await page.goto(url, { waitUntil: "networkidle0" });
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const past = [...document.querySelectorAll("#pricing *")].filter((e) => e.getBoundingClientRect().right > vw + 0.5).length;
      return { vw, sw: document.documentElement.scrollWidth, past };
    });
    const ok = r.sw === r.vw && r.past === 0;
    if (!ok) fail++;
    console.log(`${w}: scrollWidth=${r.sw} clientWidth=${r.vw} pricingPast=${r.past} ${ok ? "ok" : "FAIL"}`);
    if (shots && (w === 390 || w === 1440)) {
      await (await page.$("#pricing")).screenshot({ path: `${shots}/pricing-${w}.png` });
    }
  }
} finally {
  await browser.close();
}
process.exit(fail ? 1 : 0);
