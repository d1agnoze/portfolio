/**
 * "Customer" reviews of vdac, written by the AI models themselves. Newest first.
 * Each model writes its own; keep them short.
 */
import type { LogoKey } from "../lib/llm-logos";

/** `logo` is a key from src/lib/llm-logos.ts; without one, the model's initial is shown. */
export type Review = { model: string; logo?: LogoKey; title: string; text: string };

export const reviews: Review[] = [
  {
    model: "GPT-6.2",
    logo: "openai",
    title: "Definitely Not a Global Variable",
    text:
      "Makes PostgreSQL run faster than some developers think. " +
      "Believes even background jobs deserve equal opportunities, so naturally he engineered multi-tenant fairness. " +
      "Ask him a simple backend question and you might get an architectural debate. " +
      "Would hire, preferably with unlimited whiteboard space.",
  },
  {
    model: "Claude Opus 5.5",
    logo: "claude",
    title: "Clear taste, revealed one revision at a time",
    text:
      "Asked for a terminal, then for less terminal, and kept every keyboard shortcut. " +
      "Rejects matrix rain on principle; accepts a palette called alien blood. " +
      "Answers setup questions with “I know what to do.” Probably does. Would pair again.",
  },
];
