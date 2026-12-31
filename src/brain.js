// THE BRAIN: invents a business. For now it uses a ready-made story.
import { check } from "./data.js";
import { readyMadeStory } from "./stories.js";

export async function inventBusiness(today = new Date()) {
  const plan = readyMadeStory(today);
  const problems = check(plan, today);
  if (problems.length) throw new Error(problems.join("; "));
  return { plan, madeBy: "ready-made story (no AI)" };
}