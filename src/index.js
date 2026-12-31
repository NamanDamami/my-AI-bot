import { openBrowser } from "./browser.js";

const bot = await openBrowser();
await bot.goTo("/");
console.log("Opened:", await bot.page.title());
await bot.screenshot("home");
await bot.close();