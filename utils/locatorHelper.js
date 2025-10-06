// locatorHelper.js (CJS)

const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { suggestLocator } = require("./aiHelper");
const { timeout } = require("../playwright.config");

dotenv.config({ path: path.join(__dirname, "../.env") });

function isExpired(entry) {
  if (!entry.lastUpdated) return true;
  const ageMs = Date.now() - new Date(entry.lastUpdated).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return ageDays > process.env.CACHE_TTL_DAYS;
}

const cachePath = path.join(__dirname, "cache.json");
let cache = fs.existsSync(cachePath)
  ? JSON.parse(fs.readFileSync(cachePath, "utf8"))
  : {};

function saveCache() {
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
}

async function healLocator(page, selector, description) {
  const cached = cache[description];
  if (cached && !isExpired(cached)) {
    console.log(
      `Using cached selector ${cached.selector} for description ${description}`
    );
    return cached.selector;
  }

  console.log(`Healing locator for "${description}"...`);
  if (!page || page.isClosed()) {
    console.warn('Page is already closed, skipping healing.');
    return null;
  }
  const dom = await page.content();
  const healed = await suggestLocator(dom, description);

  cache[description] = {
    selector: healed,
    lastUpdated: new Date().toISOString(),
  };
  saveCache();

  console.log(`LLM healed selector ${healed}`);
  return healed;
}

async function safeFill(page, selector, value, description) {
  try {
    await page.fill(selector, value, {timeout: 2000});
  } catch {
    console.log(`Fill failed for the locator ${selector}`);
    const healed = await healLocator(page, selector, description);
    console.log(`Healed locator ${healed}`);
    try {
      await page.fill(healed, value);
    } catch {
      console.error(`Healed locator for "${description}" also failed.`);
      throw new Error(`Locator healing failed for: ${description}`);
    }
  }
}

async function safeClick(page, selector, description) {
  if(page.isClosed() || !page){
    console.warn('Page is already closed, skipping healing.');
    return null; 
  }
  try {
    await page.locator(selector).click({timeout:2000})
  } catch {
    console.log(`selector ${selector} click failed`);
    const healed = await healLocator(page, selector, description);
    console.log(`Healed locator ${healed}`);
    try {
      await page.click(healed);
    } catch {
      console.log(`Healed locator failed ${healed}`);
      throw new Error(`Locator healing failed for: ${description}`);
    }
  }
}

async function safeLocator(page, selector, description) {
  const locator = await page.locator(selector);
  try {
    await locator.first().waitFor({ state: "attached", timeout: 2000 });
    return locator;
  } catch {
    console.warn(`locator not found for ${description} using ${selector}`);
    const healed = await healLocator(page, selector, description);
    if (!healed) {
      throw new Error(`Locator healing failed for: ${description}`);
    }
    console.log(`Healed locator: ${healed}`);
    return page.locator(healed);
  }
}

module.exports = { safeClick, safeFill, safeLocator };
