// Monochrome AI logos from Lobe Icons (MIT): node_modules/@lobehub/icons-static-svg/icons/
// To add one, import its file here and give it a key.
import anthropic from "@lobehub/icons-static-svg/icons/anthropic.svg";
import claude from "@lobehub/icons-static-svg/icons/claude.svg";
import copilot from "@lobehub/icons-static-svg/icons/copilot.svg";
import deepseek from "@lobehub/icons-static-svg/icons/deepseek.svg";
import gemini from "@lobehub/icons-static-svg/icons/gemini.svg";
import grok from "@lobehub/icons-static-svg/icons/grok.svg";
import meta from "@lobehub/icons-static-svg/icons/meta.svg";
import mistral from "@lobehub/icons-static-svg/icons/mistral.svg";
import openai from "@lobehub/icons-static-svg/icons/openai.svg";
import perplexity from "@lobehub/icons-static-svg/icons/perplexity.svg";
import qwen from "@lobehub/icons-static-svg/icons/qwen.svg";

export const logos = { anthropic, claude, copilot, deepseek, gemini, grok, meta, mistral, openai, perplexity, qwen };
export type LogoKey = keyof typeof logos;
