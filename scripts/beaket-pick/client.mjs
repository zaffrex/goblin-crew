/* global process, Buffer */
import net from "node:net";
import fs from "node:fs";
const [sock, system] = process.argv.slice(2);
let prompt = ""; process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => (prompt += d));
process.stdin.on("end", () => {
  const c = net.createConnection(sock);
  const chunks = [];
  c.on("error", (e) => { try { fs.appendFileSync(sock + ".log", new Date().toISOString() + " client_connect_error " + (e && e.code) + "\n"); } catch { /* 무시 */ } process.exit(1); });
  c.on("data", (d) => chunks.push(d));
  c.on("end", () => {
    const out = Buffer.concat(chunks).toString("utf8");
    process.stdout.write(out);
    process.exit(/^\s*\{"error":"/.test(out) ? 1 : 0);
  });
  c.end(JSON.stringify({ system, prompt }));
});
