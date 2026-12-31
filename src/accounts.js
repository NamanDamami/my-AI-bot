// Remembers every account the bot makes, so they are never mixed up with real users.
import fs from "node:fs";
import crypto from "node:crypto";
import { ACCOUNTS_FILE } from "./config.js";

const accounts = fs.existsSync(ACCOUNTS_FILE) ? JSON.parse(fs.readFileSync(ACCOUNTS_FILE, "utf8")) : [];

export const newestAccount = () => accounts.at(-1);
export const allAccounts = () => accounts;

// "Kesarvan Woodcraft Works" becomes "kesarvanwoodcraft".
const slug = (text, words) => (text.toLowerCase().match(/[a-z]+/g) ?? ["owner"]).slice(0, words).join("");

export function makeAccount(plan, madeBy) {
  return {
    note: "Made by the bot. Not a real user.",
    // Such as harish_kesarvanwoodcraft27@gmail.com. Keep the underscore: Gmail does not
    // allow it in usernames, so this address can never belong to a real person.
    email: `${slug(plan.ownerName, 1)}_${slug(plan.businessName, 2)}${crypto.randomInt(10, 9999)}@gmail.com`,
    password: crypto.randomBytes(12).toString("base64url"),
    createdAt: new Date().toISOString(),
    signedUp: false,
    madeBy,
    plan,
  };
}

export function saveAccount(account) {
  if (!accounts.includes(account)) accounts.push(account);
  fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
}