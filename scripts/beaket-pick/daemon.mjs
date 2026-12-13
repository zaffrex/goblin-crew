// Pick daemon (#1511 길 C′). Holds the token; agent Bash only sees a 0600 socket.
// Usage: node daemon.mjs <socket-path> <real-claude-path>
// Request: JSON {system, prompt}. Fixed args, model haiku, size-capped.
/* global process, console, Buffer, setTimeout, clearTimeout */
import net from "node:net";
import fs from "node:fs";
import { spawn } from "node:child_process";

const [sock, realClaude] = process.argv.slice(2);
const MAX_REQ = 64 * 1024;
const TIMEOUT_MS = 60_000;
const MAX_CONC = 2;
let active = 0;
if (!sock || !realClaude) { console.error("usage: daemon.mjs <sock> <claude>"); process.exit(2); }
try { fs.unlinkSync(sock); } catch { /* no stale socket */ }

const server = net.createServer({ allowHalfOpen: true }, (c) => {
  const chunks = [];
  let size = 0;
  let over = false;
  c.on("data", (d) => {
    if (over) return;
    chunks.push(d); size += d.length;
    if (size > MAX_REQ) { over = true; c.end(JSON.stringify({ error: "too_large" })); c.destroy(); }
  });
  c.on("end", () => {
    if (over) return;
    let req;
    try { req = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { return c.end(JSON.stringify({ error: "bad_json" })); }
    if (typeof req.prompt !== "string" || typeof req.system !== "string") return c.end(JSON.stringify({ error: "bad_shape" }));
    if (active >= MAX_CONC) return c.end(JSON.stringify({ error: "busy" }));
    active++;
    const p = spawn(realClaude, ["-p", "--model", "haiku", "--tools", "", "--effort", "low",
      "--output-format", "json", "--system-prompt", req.system], { stdio: ["pipe", "pipe", "ignore"] });
    let out = "";
    const t = setTimeout(() => p.kill("SIGKILL"), TIMEOUT_MS);
    p.stdout.on("data", (d) => { if (out.length < MAX_REQ * 4) out += d; });
    p.stdin.on("error", () => {});
    c.on("close", () => p.kill("SIGKILL"));
    let done = false;
    const finish = (payload) => { if (done) return; done = true; active--; clearTimeout(t); c.end(payload); };
    p.on("close", (code) => finish(code === 0 ? out : JSON.stringify({ error: "claude_exit_" + code })));
    p.on("error", () => finish(JSON.stringify({ error: "spawn_failed" })));
    p.stdin.end(req.prompt);
  });
});
process.umask(0o077);
server.listen(sock, () => { fs.chmodSync(sock, 0o600); });
