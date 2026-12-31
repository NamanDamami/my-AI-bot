import { saveAccount } from "../accounts.js";

export async function signUp(bot, account) {
  if (account.signedUp) {
    console.log("  This account already exists, so sign-up is skipped");
    return;
  }
  await bot.goTo("/signup");
  await bot.page.fill("#businessName", account.plan.businessName);
  await bot.page.fill("#name", account.plan.ownerName);
  await bot.page.fill("#email", account.email);
  await bot.page.fill("#password", account.password);
  saveAccount(account); // Saved before the click, so the password is never lost.
  await bot.submit(bot.page.getByRole("button", { name: "Create account" }), "/api/auth/signup");
  account.signedUp = true;
  saveAccount(account);
}