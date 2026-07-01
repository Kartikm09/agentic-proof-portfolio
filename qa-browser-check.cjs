const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = __dirname;
const outDir = path.resolve(root, "../../outputs/agentic-proof-portfolio-prototype-2026-06-24/screenshots");
const reportPath = path.join(root, "reports/QA_RESULTS.json");
const url = process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:8068/";

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(reportPath), { recursive: true });

async function collect(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector("#proof-canvas");
    const ctx = canvas.getContext("2d");
    const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let nonBlank = 0;
    const step = Math.max(4, Math.floor(sample.length / 4000));
    for (let i = 3; i < sample.length; i += step) {
      if (sample[i] > 0) nonBlank += 1;
    }
    return {
      title: document.title,
      proofItemsAttr: Number(document.documentElement.dataset.proofItems || 0),
      roomsAttr: Number(document.documentElement.dataset.rooms || 0),
      proofCards: document.querySelectorAll("[data-evidence-id]").length,
      scenes: document.querySelectorAll(".scene").length,
      workflowStages: document.querySelectorAll(".workflow-stage").length,
      workflowTextVisible: document.body.textContent.includes("Problems become agent systems"),
      navLinks: document.querySelectorAll("header nav a").length,
      activeNavLinks: document.querySelectorAll("header nav a[aria-current]").length,
      scrollMeterVisible: Boolean(document.querySelector("#scroll-progress")),
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      canvasNonBlankPixels: nonBlank,
      images: [...document.images].map((img) => ({
        src: img.getAttribute("src"),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        alt: img.alt
      })),
      sameOriginBrokenLinks: [...document.links]
        .filter((link) => link.origin === location.origin)
        .filter((link) => {
          const href = link.getAttribute("href") || "";
          if (href.startsWith("#")) return !document.querySelector(href);
          return false;
        })
        .map((link) => link.getAttribute("href")),
      boundaryVisible: document.body.textContent.includes("No fake users"),
      originCopyVisible: document.body.textContent.includes("proof-backed AI evaluation"),
      unsupportedPositiveClaim: /serving [0-9,]+|[0-9,]+ users|funded by|revenue of|guaranteed ranking|top ranked/i.test(document.body.textContent)
    };
  });
}

async function waitForImages(page) {
  await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 60000 });
}

async function waitForApp(page) {
  await page.waitForFunction(() => Number(document.documentElement.dataset.proofItems || 0) > 0, null, { timeout: 45000 });
  await waitForImages(page);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
  await waitForApp(page);
  const desktop = await collect(page);
  await page.screenshot({ path: path.join(outDir, "prototype-desktop-origin-1280x720.png"), fullPage: false });

  await page.evaluate(() => document.querySelector("#eval-room").scrollIntoView());
  const evalRoute = await collect(page);
  await page.screenshot({ path: path.join(outDir, "prototype-desktop-eval-room-1280x720.png"), fullPage: false });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
  await waitForApp(page);
  const mobile = await collect(page);
  await page.screenshot({ path: path.join(outDir, "prototype-mobile-origin-390x844.png"), fullPage: false });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded", timeout: 15000 });
  await waitForApp(page);
  const reducedMotion = await collect(page);
  await page.screenshot({ path: path.join(outDir, "prototype-mobile-reduced-motion-390x844.png"), fullPage: false });

  await browser.close();

  const report = {
    checked_at: new Date().toISOString(),
    url,
    desktop,
    evalRoute,
    mobile,
    reducedMotion,
    errors,
    screenshots: {
      desktop: path.join(outDir, "prototype-desktop-origin-1280x720.png"),
      evalRoute: path.join(outDir, "prototype-desktop-eval-room-1280x720.png"),
      mobile: path.join(outDir, "prototype-mobile-origin-390x844.png"),
      reducedMotion: path.join(outDir, "prototype-mobile-reduced-motion-390x844.png")
    },
    pass:
      errors.length === 0 &&
      desktop.proofCards === desktop.proofItemsAttr &&
      desktop.roomsAttr === 5 &&
      desktop.workflowStages === 5 &&
      desktop.workflowTextVisible &&
      desktop.scrollMeterVisible &&
      desktop.activeNavLinks >= 1 &&
      desktop.scenes >= 6 &&
      desktop.canvasNonBlankPixels > 0 &&
      mobile.canvasNonBlankPixels > 0 &&
      reducedMotion.canvasNonBlankPixels > 0 &&
      !desktop.horizontalOverflow &&
      !mobile.horizontalOverflow &&
      !reducedMotion.horizontalOverflow &&
      desktop.images.every((img) => img.complete && img.naturalWidth > 0 && img.alt) &&
      mobile.images.every((img) => img.complete && img.naturalWidth > 0 && img.alt) &&
      desktop.sameOriginBrokenLinks.length === 0 &&
      mobile.sameOriginBrokenLinks.length === 0 &&
      desktop.originCopyVisible &&
      desktop.boundaryVisible &&
      !desktop.unsupportedPositiveClaim
  };

  fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (!report.pass) process.exit(1);
})();
