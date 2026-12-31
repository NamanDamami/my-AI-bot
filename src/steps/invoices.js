export async function addInvoices(bot, data) {
  await bot.goTo("/app/receivables");
  const screen = await bot.page.locator("main").innerText();
  if (data.invoices.some((i) => screen.includes(i.invoice_ref))) {
    console.log("  Already added earlier, so skipped");
  } else {
    await bot.page.locator("textarea").first().fill(data.invoicesCsv);
    const reply = await bot.submit(bot.page.getByRole("button", { name: "Add invoices" }), "/api/receivables");
    console.log(`  The app replied: ${reply.slice(0, 200)}`);
  }
  await setPaidDates(bot, data.invoices.filter((i) => i.paid_on));
}

// The "Mark paid" button always uses today's date. For old invoices, the bot
// sends the real payment date to the same place that the button uses.
async function setPaidDates(bot, paid) {
  if (!paid.length) return;
  const count = await bot.page.evaluate(async (list) => {
    const { rows } = await (await fetch("/api/sheet/invoices")).json();
    let done = 0;
    for (const invoice of list) {
      const row = rows.find((r) => r.invoiceRef === invoice.invoice_ref && r.status !== "paid");
      if (!row) continue;
      const reply = await fetch("/api/receivables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, status: "paid", paidOn: invoice.paid_on }),
      });
      if (!reply.ok) throw new Error(`Could not mark ${invoice.invoice_ref} as paid`);
      done++;
    }
    return done;
  }, paid);
  console.log(`  Marked ${count} old invoices as paid`);
}