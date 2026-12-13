// Pick daemon (#1511 길 C′). Holds the token; agent Bash only sees a 0600 socket.
// Usage: node daemon.mjs <socket-path> <real-claude-path>
// Request: JSON {system, prompt}. Fixed args, model haiku, size-capped.
import net from "node:net";
import fs from "node:fs";
import { spawn } from "node:child_process";

const [sock, realClaude] = process.argv.slice(2);
const MAX_REQ = 64 * 1024;
const TIMEOUT_MS = 60_000;
if (!sock || !realClaude) { console.error("usage: daemon.mjs <sock> <claude>"); process.exit(2); }
try { fs.unlinkSync(sock); } catch {}

const server = net.createServer({ allowHalfOpen: true }, (c) => {
  let buf = "";
  let over = false;
  c.on("data", (d) => {
    buf += d;
    if (buf.length > MAX_REQ) { over = true; c.end(JSON.stringify({ error: "too_large" })); c.destroy(); }
  });
  c.on("end", () => {
    if (over) return;
    let req;
    try { req = JSON.parse(buf); } catch { return c.end(JSON.stringify({ error: "bad_json" })); }
    if (typeof req.prompt !== "string" || typeof req.system !== "string") return c.end(JSON.stringify({ error: "bad_shape" }));
    const p = spawn(realClaude, ["-p", "--model", "haiku", "--tools", "", "--effort", "low",
      "--output-format", "json", "--system-prompt", req.system], { stdio: ["pipe", "pipe", "ignore"] });
    let out = "";
    const t = setTimeout(() => p.kill("SIGKILL"), TIMEOUT_MS);
    p.stdout.on("data", (d) => { if (out.length < MAX_REQ * 4) out += d; });
    p.on("close", () => { clearTimeout(t); c.end(out); });
    p.on("error", () => { clearTimeout(t); c.end(JSON.stringify({ error: "spawn_failed" })); });
    p.stdin.end(req.prompt);
  });
});
server.listen(sock, () => { fs.chmodSync(sock, 0o600); });
