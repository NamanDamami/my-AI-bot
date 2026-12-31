// THE HANDS: opens a real browser and gives the other files simple actions.
import fs from "node:fs";
import { chromium } from "playwright";
import { SITE, HIDE_BROWSER } from "./config.js";

export async function openBrowser() {
  fs.mkdirSync("output", { recursive: true });
  // slowMo adds a small pause, so you can watch the bot work.
  const browser = await chromium.launch({ headless: HIDE_BROWSER, slowMo: HIDE_BROWSER ? 0 : 250 });

  const bot = {
    page: null,

    // Start with a clean browser window, like a new visitor.
    async freshWindow() {
      await bot.page?.context().close();
      bot.page = await (await browser.newContext()).newPage();
      bot.page.setDefaultTimeout(20000);
    },

    async goTo(path) {
      await bot.page.goto(SITE + path);
      await bot.page.waitForLoadState("networkidle");
    },

    // Click a button and wait for Pravah's reply, so a failure is never missed.
    async submit(button, api) {
      const [reply] = await Promise.all([
        bot.page.waitForResponse((r) => r.url().startsWith(SITE + api) && r.request().method() !== "GET"),
        button.click(),
      ]);
      const text = await reply.text().catch(() => "");
      if (!reply.ok()) throw new Error(`Pravah said no (${reply.status()}): ${text.slice(0, 300)}`);
      await bot.page.waitForLoadState("networkidle");
      return text;
    },

    async screenshot(name) {
      await bot.page.screenshot({ path: `output/${name}.png`, fullPage: true });
    },

    async close() {
      await browser.close();
    },
  };

  await bot.freshWindow();
  return bot;
}