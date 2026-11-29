// Render a thumbnail HTML page to a 1280x720 PNG.
// Usage: node thumbnails/render.js thumbnails/cpp-planet.html thumbnails/cpp-planet.png
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const [src, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.resolve(src));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: out });
  await browser.close();
})();
