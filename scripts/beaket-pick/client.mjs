/* global process, Buffer */
import net from "node:net";
const [sock, system] = process.argv.slice(2);
let prompt = ""; process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => (prompt += d));
process.stdin.on("end", () => {
  const c = net.createConnection(sock);
  const chunks = [];
  c.on("error", () => process.exit(1));
  c.on("data", (d) => chunks.push(d));
  c.on("end", () => {
    const out = Buffer.concat(chunks).toString("utf8");
    process.stdout.write(out);
    process.exit(/^\s*\{"error":"/.test(out) ? 1 : 0);
  });
  c.end(JSON.stringify({ system, prompt }));
});
