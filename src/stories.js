// Ready-made fictional businesses, used when there is no AI key.
// Amounts and dates change a little each time, so no two runs are the same.
import { iso, addDays } from "./data.js";

const vary = (base, by = 0.12) => Math.round(base * (1 - by + Math.random() * 2 * by));
// People do not buy or sell on exactly the same day every month.
const nearDay = (day) => Math.min(28, Math.max(1, day - 1 + Math.floor(Math.random() * 4)));

// month: 3 = three months ago, 0 = this month.
const STORIES = [
  {
    businessName: "Kesarvan Woodcraft",
    ownerName: "Harish Kesarvan",
    address: "Workshop 7, Basni Phase 2, Jodhpur, Rajasthan",
    story: "A family workshop that makes school desks and home furniture. Orders are good, but its biggest school customer pays late.",
    problems: ["Aarohan Vidya School pays weeks late", "The band saw motor failed two months ago", "Sales were slow last month"],
    openingBalance: 386400, safetyThreshold: 125000, invoicePrefix: "KW",
    slow: { month: 1, sales: 0.62 },
    fixed: [
      [1, "Workshop rent", 32000, "Mahaveer Estates", "Rent"],
      [5, "Machine loan EMI", 18640, "Bank loan", "Loan"],
      [7, "Wages, 6 workers", 104500, "Staff wages", "Payroll"],
    ],
    changing: [
      [10, "out", "Electricity bill", 11850, "Electricity board", "Utilities"],
      [12, "out", "Sheesham and mango wood", 96400, "Thar Timber Depot", "Purchases"],
      [15, "out", "Hinges, polish and screws", 14280, "Girnar Hardware", "Purchases"],
      [20, "out", "GST payment", 21750, "GST", "Tax"],
      [24, "out", "Tempo hire for deliveries", 7650, "Bhati Transport", "Transport"],
    ],
    sales: [
      [4, "Showroom sales, week 1", 38200, "Walk-in customers"],
      [11, "Showroom sales, week 2", 44750, "Walk-in customers"],
      [18, "Showroom sales, week 3", 36900, "Walk-in customers"],
      [25, "Showroom sales, week 4", 47300, "Walk-in customers"],
      [14, "Hotel room furniture, part payment", 118500, "Rohida Heritage Stay"],
    ],
    events: [
      [3, 22, "in", "School desks, advance", 85000, "Aarohan Vidya School", "Sales"],
      [2, 17, "out", "Band saw motor replaced", 42800, "Marudhar Machine Works", "Repairs"],
    ],
    settled: [["Aarohan Vidya School", 58600, 78, 23], ["Rohida Heritage Stay", 41300, 61, 4], ["Aarohan Vidya School", 63900, 47, 27], ["Rohida Heritage Stay", 38750, 30, 6]],
    invoices: [["Aarohan Vidya School", 142600, -34], ["Aarohan Vidya School", 68400, -9], ["Rohida Heritage Stay", 97250, 12], ["Dhora Cafe", 31800, 6], ["Rohida Heritage Stay", 54900, 33]],
  },
  {
    businessName: "Nilavati Handloom House",
    ownerName: "Sudha Raghavendran",
    address: "18 Weavers Lane, Kanchipuram, Tamil Nadu",
    story: "A saree and fabric seller supplying boutiques. Festival sales were strong, but yarn now costs more and one boutique keeps delaying payment.",
    problems: ["Yarn prices rose in the last two months", "Mayurika Boutique delays its payments", "Rain damaged stock and the roof needed repair"],
    openingBalance: 452300, safetyThreshold: 150000, invoicePrefix: "NHH",
    slow: { month: 0, sales: 0.7 },
    fixed: [
      [2, "Shop and store room rent", 41500, "Sri Annai Properties", "Rent"],
      [5, "Shop staff salaries", 78000, "Staff salaries", "Payroll"],
      [9, "Loom loan EMI", 22380, "Bank loan", "Loan"],
    ],
    changing: [
      [8, "out", "Weavers' wages", 88600, "Weavers group", "Payroll"],
      [11, "out", "Electricity bill", 8940, "Electricity board", "Utilities"],
      [13, "out", "Silk and cotton yarn", 112700, "Ponni Yarn Traders", "Purchases", { 1: 1.14, 0: 1.21 }],
      [20, "out", "GST payment", 26300, "GST", "Tax"],
      [23, "out", "Courier for boutique orders", 6420, "Vaigai Parcel Service", "Transport"],
    ],
    sales: [
      [6, "Counter sales, first week", 58400, "Walk-in customers"],
      [16, "Counter sales, mid month", 71900, "Walk-in customers"],
      [27, "Counter sales, month end", 66250, "Walk-in customers"],
      [18, "Silk sarees, 12 pieces", 132400, "Tharagai Silks Corner"],
      [22, "Cotton sarees, repeat order", 54700, "Mayurika Boutique"],
    ],
    events: [
      [2, 12, "in", "Festival stall sales", 96350, "Walk-in customers", "Sales"],
      [1, 21, "out", "Store room roof repair after rain", 37600, "Selvam Building Works", "Repairs"],
      [0, 10, "in", "Damaged stock sold at discount", 14800, "Walk-in customers", "Sales"],
    ],
    settled: [["Mayurika Boutique", 39400, 80, 19], ["Tharagai Silks Corner", 72600, 58, 2], ["Mayurika Boutique", 46850, 49, 25], ["Tharagai Silks Corner", 64300, 26, 5]],
    invoices: [["Mayurika Boutique", 61850, -27], ["Mayurika Boutique", 43200, -6], ["Tharagai Silks Corner", 118300, 14], ["Oviya Bridal Studio", 76500, 25]],
  },
  {
    businessName: "Jhelumika Bakes and Catering",
    ownerName: "Tanveer Ahluwalia",
    address: "Shop 3, Sector 22 Market, Chandigarh",
    story: "A bakery that also caters for offices and weddings. The shop is steady, but catering customers pay late and the oven broke during the busy season.",
    problems: ["Office catering bills are paid late", "The main oven broke in the busy season", "Butter and flour cost more this month"],
    openingBalance: 268900, safetyThreshold: 90000, invoicePrefix: "JB",
    slow: { month: 2, sales: 0.75 },
    fixed: [
      [3, "Shop rent", 38000, "Sector Market landlord", "Rent"],
      [6, "Salaries, 5 staff", 87500, "Staff salaries", "Payroll"],
      [10, "Delivery van EMI", 13275, "Bank loan", "Loan"],
    ],
    changing: [
      [4, "out", "Flour, butter and sugar", 48700, "Satluj Provisions", "Purchases", { 0: 1.18 }],
      [12, "out", "Gas cylinders", 9860, "Gas agency", "Utilities"],
      [14, "out", "Electricity bill", 13420, "Electricity board", "Utilities"],
      [17, "out", "Eggs, cream and fruit", 27350, "Doaba Fresh Supply", "Purchases"],
      [20, "out", "GST payment", 11900, "GST", "Tax"],
      [22, "out", "Cake boxes and bags", 6780, "Rangoli Packaging", "Purchases"],
    ],
    sales: [
      [7, "Bakery sales, week 1", 49300, "Walk-in customers"],
      [14, "Bakery sales, week 2", 52650, "Walk-in customers"],
      [21, "Bakery sales, week 3", 47800, "Walk-in customers"],
      [28, "Bakery sales, week 4", 58900, "Walk-in customers"],
      [19, "Office lunches for the month", 64200, "Pinjore Tech Offices"],
    ],
    events: [
      [1, 16, "out", "Main oven repair", 34500, "Shivalik Kitchen Repairs", "Repairs"],
      [1, 24, "in", "Wedding dessert table, advance", 45000, "Bedi family wedding", "Sales"],
      [0, 9, "in", "Wedding dessert table, balance", 38500, "Bedi family wedding", "Sales"],
    ],
    settled: [["Pinjore Tech Offices", 52400, 76, 16], ["Morni Hills Resort", 28900, 55, 3], ["Pinjore Tech Offices", 57800, 45, 21], ["Morni Hills Resort", 33600, 24, 7]],
    invoices: [["Pinjore Tech Offices", 58700, -21], ["Morni Hills Resort", 46350, -4], ["Pinjore Tech Offices", 66900, 10], ["Kalka Coaching Centre", 22400, 18]],
  },
];

export function readyMadeStory(today) {
  const s = STORIES[Math.floor(Math.random() * STORIES.length)];
  const transactions = [];
  const add = (month, day, direction, description, amount, counterparty, category) => {
    let date = new Date(today.getFullYear(), today.getMonth() - month, day);
    if (date.getDay() === 0) date = addDays(date, 1); // Banks are closed on Sunday.
    if (date <= today) transactions.push({ date: iso(date), description, amount, direction, counterparty, category });
  };

  for (let month = 3; month >= 0; month--) {
    for (const [day, text, amount, who, category] of s.fixed) add(month, day, "out", text, amount, who, category);
    for (const [day, dir, text, amount, who, category, rise] of s.changing) add(month, nearDay(day), dir, text, vary(amount * (rise?.[month] ?? 1), 0.07), who, category);
    for (const [day, text, amount, who] of s.sales) add(month, nearDay(day), "in", text, vary(amount * (s.slow.month === month ? s.slow.sales : 1)), who, "Sales");
  }
  for (const [month, day, dir, text, amount, who, category] of s.events) add(month, day, dir, text, amount, who, category);
  // Old invoices that are already paid. days = how long ago it was due, late = how many days late it was paid.
  let number = 180 + Math.floor(Math.random() * 60);
  const nextRef = () => `${s.invoicePrefix}-${number++}`;
  const settled = s.settled.map(([counterparty, base, days, late]) => {
    const invoice = { invoice_ref: nextRef(), counterparty, amount: vary(base, 0.06), due_date: iso(addDays(today, -days)), paid_on: iso(addDays(today, late - days)) };
    transactions.push({ date: invoice.paid_on, description: `Payment for invoice ${invoice.invoice_ref}`, amount: invoice.amount, direction: "in", counterparty, category: "Sales", extra: true });
    return invoice;
  });
  const open = s.invoices.map(([counterparty, base, days]) => ({ invoice_ref: nextRef(), counterparty, amount: vary(base, 0.06), due_date: iso(addDays(today, days)), paid_on: "" }));
  const invoices = [...settled, ...open];
  transactions.sort((a, b) => a.date.localeCompare(b.date));

  // Raise the opening balance if needed, so the bank never goes below zero.
  let balance = 0;
  let lowest = 0;
  for (const t of transactions) {
    balance += t.direction === "in" ? t.amount : -t.amount;
    lowest = Math.min(lowest, balance);
  }
  const openingBalance = Math.ceil(Math.max(s.openingBalance, 25000 - lowest) / 1000) * 1000;

  const { businessName, ownerName, address, story, problems, safetyThreshold } = s;
  return { businessName, ownerName, address, story, problems, openingBalance, safetyThreshold, transactions, invoices };
}