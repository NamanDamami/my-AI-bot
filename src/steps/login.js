export async function logIn(bot, account) {
  await bot.freshWindow(); // A clean window proves that the login really works.
  await bot.goTo("/login");
  await bot.page.fill("#email", account.email);
  await bot.page.fill("#password", account.password);
  await bot.submit(bot.page.locator("form button[type=submit]"), "/api/auth/login");
  await bot.page.waitForURL("**/app**");
}