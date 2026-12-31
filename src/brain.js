// THE BRAIN: invents a believable small business, with everyday money problems.
// With a free Gemini key the AI writes it. Without one, stories.js is used instead.
import { z } from "zod";
import { iso, check } from "./data.js";
import { readyMadeStory } from "./stories.js";

const Plan = z.object({
  businessName: z.string(),
  ownerName: z.string(),
  address: z.string(),
  story: z.string().describe("Two or three simple sentences about the business and its situation now"),
  problems: z.array(z.string()).describe("2 to 4 money problems. Each must be visible in the transactions or invoices"),
  openingBalance: z.number().describe("Bank balance in rupees before the first transaction"),
  safetyThreshold: z.number().describe("Lowest cash level the owner is comfortable with, in rupees"),
  transactions: z.array(
    z.object({
      date: z.string().describe("YYYY-MM-DD"),
      description: z.string(),
      amount: z.number().describe("Positive whole rupees"),
      direction: z.enum(["in", "out"]),
      counterparty: z.string(),
      category: z.string(),
    }),
  ),
  invoices: z.array(
    z.object({
      invoice_ref: z.string(),
      counterparty: z.string(),
      amount: z.number().describe("Positive whole rupees"),
      due_date: z.string().describe("YYYY-MM-DD"),
      paid_on: z.string().describe("YYYY-MM-DD, or empty if it is not paid yet"),
    }),
  ),
});

const prompt = (from, to) => `Invent one small Indian business and its bookkeeping, to test a cash-flow forecasting app. It should read as if a real owner had typed it in.

Today is ${to}. Write 40 to 55 transactions dated from ${from} to ${to}, in date order.

The business
- Choose any ordinary trade and any Indian town.
- Every business and person must be fictional. Never name a real bank, electricity company or brand. Write "Bank loan" and "Electricity board" instead.
- Leave out phone numbers, GSTINs and email addresses.

The transactions
- Write descriptions the way a busy owner would, short and specific, such as "Part payment for school desks".
- Use natural, uneven amounts such as 47,385. Do not put sales and purchases on the same day every month. Keep fixed costs such as rent and loan EMI the same every month, on about the same day.
- Let sales, stock purchases and electricity change from month to month.
- Write 5 to 8 sales in every month. Over the whole period, money in should be about the same as money out, or a little more.
- Use the same few customers and suppliers again and again, with exactly the same spelling.

The problems
- Include 2 to 4 everyday problems, such as a customer who pays late, a slow month, a sudden repair or a supplier raising prices.
- Show each one in the numbers, not only in the story.

The invoices
- Write 4 to 7 unpaid customer invoices, some overdue and some due in the next 45 days.
- Also write 4 older invoices that are already paid: two each for two regular customers. One customer usually pays on time, the other 10 to 30 days late.
- List the payment of each paid invoice as a transaction, with the same amount, on its paid_on date.
- Do not list an unpaid invoice as money received.

The opening balance and safety threshold must be whole thousands, such as 386000. The numbers must add up: starting from the opening balance, the bank balance must never go below zero on any date.`;

// If one model is busy, the bot tries the next. If all are busy, it waits and starts again.
const MODELS = ["gemini-flash-latest", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const WAIT_SECONDS = 20;

async function askGemini(text) {
  let problem;
  for (const [turn, model] of [...MODELS, ...MODELS, ...MODELS].entries()) {
    if (turn && turn % MODELS.length === 0) {
      console.log(`  Gemini is busy. Trying again in ${WAIT_SECONDS} seconds`);
      await new Promise((done) => setTimeout(done, WAIT_SECONDS * 1000));
    }
    const reply = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: { responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(Plan) },
      }),
      signal: AbortSignal.timeout(180000), // Give up after 3 minutes.
    });
    const answer = await reply.json().catch(() => ({}));
    if (reply.ok) {
      const parts = answer.candidates?.[0]?.content?.parts ?? [];
      return Plan.parse(JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("")));
    }
    problem = `Gemini said no (${reply.status}): ${answer.error?.message ?? "no reason given"}`;
    if (![404, 429, 500, 503].includes(reply.status)) break;
  }
  throw new Error(problem);
}

// The AI writes good stories but can slip on the sums, so the bot fixes the small ones.
function tidy(plan) {
  for (const i of plan.invoices.filter((i) => i.paid_on)) {
    const listed = plan.transactions.some((t) => t.direction === "in" && t.date === i.paid_on && t.amount === i.amount);
    if (!listed) plan.transactions.push({ date: i.paid_on, description: `Payment for invoice ${i.invoice_ref}`, amount: i.amount, direction: "in", counterparty: i.counterparty, category: "Sales" });
  }
  plan.transactions.sort((a, b) => a.date.localeCompare(b.date));
  let balance = 0;
  let lowest = 0;
  for (const t of plan.transactions) {
    balance += t.direction === "in" ? t.amount : -t.amount;
    lowest = Math.min(lowest, balance);
  }
  // Raise the opening balance if the bank would go below zero, and use whole thousands.
  plan.openingBalance = Math.ceil(Math.max(plan.openingBalance, 25000 - lowest) / 1000) * 1000;
  plan.safetyThreshold = Math.max(1000, Math.round(plan.safetyThreshold / 1000) * 1000);
  return plan;
}

// Things that are allowed but do not look like a real business.
function looksFake(plan) {
  const wrong = [];
  const total = (direction) => plan.transactions.filter((t) => t.direction === direction).reduce((sum, t) => sum + t.amount, 0);
  const amounts = [...new Set(plan.transactions.map((t) => t.amount))];
  const names = plan.transactions.map((t) => `${t.description} ${t.counterparty}`).join(" ");
  const real = names.match(/\b(\w*ESCOM|MSEB|State Bank|SBI|HDFC|ICICI|Axis Bank|Tata|Reliance|Airtel|Jio)\b/i);
  if (plan.transactions.length < 40) wrong.push(`only ${plan.transactions.length} transactions, but at least 40 are needed`);
  if (total("in") < total("out") * 0.85) wrong.push("much more money goes out than comes in, so add more sales or lower the costs");
  if (amounts.filter((a) => a % 500 === 0).length > amounts.length * 0.4) wrong.push("too many round amounts, so use uneven ones such as 47,385");
  if (real) wrong.push(`"${real[0]}" is a real company, so use a general name`);
  return wrong;
}

async function makePlan(today) {
  const from = iso(new Date(today.getFullYear(), today.getMonth() - 3, 1));
  const ask = prompt(from, iso(today));
  let note = "";
  // If a plan breaks a rule, tell the AI what was wrong and try again.
  for (let attempt = 1; ; attempt++) {
    const plan = tidy(await askGemini(ask + note));
    const mistakes = check(plan, today);
    const problems = [...mistakes, ...looksFake(plan)];
    if (!problems.length || (attempt === 3 && !mistakes.length)) return plan;
    if (attempt === 3) throw new Error(`the plan broke the rules: ${problems.slice(0, 3).join("; ")}`);
    console.log("  The plan was not good enough, so the AI is trying again");
    note = `\n\nAn earlier attempt failed these checks. Avoid them:\n- ${problems.slice(0, 10).join("\n- ")}`;
  }
}

export async function inventBusiness(today = new Date()) {
  if (process.env.GEMINI_API_KEY) {
    console.log("  Asking Gemini AI. This can take a minute or two.");
    try {
      return { plan: await makePlan(today), madeBy: "Gemini AI" };
    } catch (error) {
      console.log(`  ! The AI did not work: ${error.message}`);
      console.log("  Using a ready-made story instead.");
    }
  } else {
    console.log("  No AI key found, so using a ready-made story.");
  }
  const plan = readyMadeStory(today);
  const problems = check(plan, today);
  if (problems.length) throw new Error(problems.join("; "));
  return { plan, madeBy: "ready-made story (no AI)" };
}