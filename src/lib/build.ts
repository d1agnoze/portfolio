import { execSync } from "node:child_process";
import { profile } from "../data/profile";

function git(args: string): string {
  try {
    return execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

const sha = process.env.GITHUB_SHA || git("rev-parse HEAD");

/** The commit and time this build was made from, for the footer and the colophon. */
export const build = {
  sha,
  short: sha.slice(0, 7),
  date: new Date(),
  url: sha ? `${profile.repo}/commit/${sha}` : profile.repo,
};
