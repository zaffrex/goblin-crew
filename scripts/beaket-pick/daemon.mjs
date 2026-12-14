// Pick daemon (#1511 길 C′). Holds the token; agent Bash only sees a 0600 socket.
// Usage: node daemon.mjs <socket-path> <real-claude-path|auto>
// "auto": resolve `claude` on PATH per request, skipping PICK_SHIM_DIR (the action installs claude after this starts).
// Request: JSON {system, prompt}. Fixed args, model haiku, size-capped.
/* global process, console, Buffer, setTimeout, clearTimeout */
import net from "node:net";
import fs from "node:fs";
import { spawn } from "node:child_process";

const [sock, realArg] = process.argv.slice(2);
const realClaude = realArg;
function resolveClaude() {
  if (realArg !== "auto") return realArg;
  const skip = process.env.PICK_SHIM_DIR;
  const home = process.env.HOME || "";
  for (const d of [...(process.env.PATH || "").split(":"), home + "/.local/bin", home + "/.claude/local"]) {
    if (!d || d === skip) continue;
    const f = d + "/claude";
    try { fs.accessSync(f, fs.constants.X_OK); return f; } catch { /* next */ }
  }
  return null;
}
// 실패 사유를 `<sock>.log`에 한 줄 남긴다(#1511). 값은 사유 코드·경로·에이전트 stdout 앞 200자(no_claude의 PATH는 2000자)뿐, 토큰은 없다.
const note = (why, extra = "", max = 200) => {
  try { fs.appendFileSync(sock + ".log", new Date().toISOString() + " " + why + " " + String(extra).slice(0, max).replace(/\s+/g, " ") + "\n"); } catch { /* 로그 실패는 무시 */ }
};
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
    try { req = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { note("bad_json"); return c.end(JSON.stringify({ error: "bad_json" })); }
    if (typeof req.prompt !== "string" || typeof req.system !== "string") { note("bad_shape"); return c.end(JSON.stringify({ error: "bad_shape" })); }
    if (active >= MAX_CONC) { note("busy"); return c.end(JSON.stringify({ error: "busy" })); }
    const bin = resolveClaude();
    if (!bin) { note("no_claude", "PATH=" + (process.env.PATH || "") + " HOME=" + (process.env.HOME || ""), 2000); return c.end(JSON.stringify({ error: "no_claude" })); }
    active++;
    const p = spawn(bin, ["-p", "--model", "haiku", "--tools", "", "--effort", "low",
      "--output-format", "json", "--system-prompt", req.system], { stdio: ["pipe", "pipe", "ignore"] });
    let out = "";
    const t = setTimeout(() => p.kill("SIGKILL"), TIMEOUT_MS);
    p.stdout.on("data", (d) => { if (out.length < MAX_REQ * 4) out += d; });
    p.stdin.on("error", () => {});
    c.on("close", () => p.kill("SIGKILL"));
    let done = false;
    const finish = (payload) => { if (done) return; done = true; active--; clearTimeout(t); c.end(payload); };
    p.on("close", (code) => { if (code !== 0) note("claude_exit_" + code, out); finish(code === 0 ? out : JSON.stringify({ error: "claude_exit_" + code })); });
    p.on("error", () => { note("spawn_failed", bin); finish(JSON.stringify({ error: "spawn_failed" })); });
    p.stdin.end(req.prompt);
  });
});
process.umask(0o077);
server.listen(sock, () => { fs.chmodSync(sock, 0o600); });
