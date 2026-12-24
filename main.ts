// Boost X Daily Entry — boost-x-daily-20261223-2000
// Reads POSTS.json next to this file, validates it, and writes it to the
// output directory. No dependencies; run with Node's built-in TypeScript
// support: `node main.ts`.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

interface PostsFile {
  posts: string[];
}

const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function validatePosts(data: unknown): PostsFile {
  if (typeof data !== "object" || data === null) {
    throw new Error("POSTS.json must contain a JSON object");
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error("POSTS.json must have a \"posts\" array");
  }
  if (posts.length !== 4) {
    throw new Error(`expected exactly 4 posts, got ${posts.length}`);
  }
  for (const post of posts) {
    if (typeof post !== "string" || !STATUS_URL.test(post)) {
      throw new Error(`not an x.com status URL: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error("posts must be unique");
  }
  return { posts: posts as string[] };
}

function writeOutput(content: string): string {
  const candidates = ["/output", join(here, "output")];
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true });
      const target = join(dir, "POSTS.json");
      writeFileSync(target, content);
      return target;
    } catch {
      // Not writable (e.g. /output outside the sandbox) — try the next one.
    }
  }
  throw new Error("could not write POSTS.json to any output directory");
}

function main(): void {
  const raw = readFileSync(join(here, "POSTS.json"), "utf8");
  const data = validatePosts(JSON.parse(raw));
  writeOutput(JSON.stringify(data) + "\n");
  console.log("wrote POSTS.json");
}

main();
