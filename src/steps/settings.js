export async function fillSettings(bot, plan) {
  await bot.goTo("/app/settings");
  await bot.page.fill("[name=openingBalance]", String(plan.openingBalance));
  await bot.page.fill("[name=safetyThreshold]", String(plan.safetyThreshold));
  await bot.submit(bot.page.getByRole("button", { name: "Save settings" }), "/api/settings");
  await bot.page.fill("[name=address]", plan.address);
  await bot.submit(bot.page.getByRole("button", { name: "Save business details" }), "/api/settings");
}