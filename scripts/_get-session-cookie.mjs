import { readFileSync, writeFileSync } from "node:fs";
import WebSocket from "ws";
import { createClient } from "@supabase/supabase-js";
globalThis.WebSocket ??= WebSocket;

const contents = readFileSync("./.env.local", "utf8");
const env = {};
for (const line of contents.split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const eq = t.indexOf("=");
  if (eq === -1) continue;
  env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.signInWithPassword({
  email: "test-admin@bno.local",
  password: "zgFPQ_E7d4C6",
});

if (error) {
  console.error("SIGNIN ERROR:", error.message);
  process.exit(1);
}

const ref = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0];
const cookieName = `sb-${ref}-auth-token`;
const json = JSON.stringify(data.session);
const b64url = Buffer.from(json, "utf8")
  .toString("base64")
  .replace(/\+/g, "-")
  .replace(/\//g, "_")
  .replace(/=+$/, "");
const cookieValue = "base64-" + b64url;

// Netscape cookie jar format for curl -b/-c
const line = [
  "localhost",
  "FALSE",
  "/",
  "FALSE",
  "0",
  cookieName,
  cookieValue,
].join("\t");

writeFileSync(
  "N:/temp/claude/n--Peptide-site/c2c0d336-a42c-4351-b44e-d8f95b8d87dc/scratchpad/cookies.txt",
  "# Netscape HTTP Cookie File\n" + line + "\n"
);
console.log("COOKIE WRITTEN. name:", cookieName, "length:", cookieValue.length);
