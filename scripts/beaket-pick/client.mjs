/* global process */
import net from "node:net";
const [sock, system] = process.argv.slice(2);
let prompt = ""; process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => (prompt += d));
process.stdin.on("end", () => {
  const c = net.createConnection(sock);
  c.on("error", () => process.exit(1));
  c.on("data", (d) => process.stdout.write(d));
  c.on("end", () => process.exit(0));
  c.on("data", (d) => { if (d.includes('{"error":"')) process.exitCode = 1; });
  c.end(JSON.stringify({ system, prompt }));
});
