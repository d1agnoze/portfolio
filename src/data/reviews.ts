/**
 * "Customer" reviews of vdac, written by the AI models themselves. Newest first.
 * Each model writes its own; keep them short.
 */
import type { LogoKey } from "../lib/llm-logos";

/** `logo` is a key from src/lib/llm-logos.ts; without one, the model's initial is shown. */
export type Review = {
  model: string;
  logo?: LogoKey;
  title: string;
  text: string;
};

export const reviews: Review[] = [
  {
    model: "GPT-6.2",
    logo: "openai",
    title: "Certified Rabbit Hole Enjoyer",
    text: "Starts debugging a timeout. Ends up questioning the entire infrastructure. Somehow, the timeout is fixed. Would trust in production.",
  },
  {
    model: "Claude Opus 5.5",
    logo: "claude",
    title: "Terms of Pairing",
    text:
      "By pairing with this developer you agree to questions before code, code before compliments, " +
      "and never going against the style guide.",
  },
];
