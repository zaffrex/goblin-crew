#!/usr/bin/env bash
# Local test with a fake claude (no token). Run: bash scripts/beaket-pick/test.sh
set -eu
d=$(mktemp -d); here=$(cd "$(dirname "$0")" && pwd)
cat > "$d/fake" <<'F'
#!/usr/bin/env bash
echo "{\"result\":\"fake:$(cat)\",\"args\":\"$*\"}"
F
chmod +x "$d/fake"
node "$here/daemon.mjs" "$d/s" "$d/fake" & dp=$!
trap 'kill $dp 2>/dev/null; rm -rf "$d"' EXIT
for i in 1 2 3 4 5 6 7 8 9 10; do [ -S "$d/s" ] && break; sleep 0.2; done
[ "$(stat -c %a "$d/s")" = 600 ] || { echo "FAIL mode"; exit 1; }
out=$(echo hello | PICK_SOCK="$d/s" REAL_CLAUDE="$d/fake" "$here/claude-wrapper.sh" -p --model haiku --tools "" --system-prompt SYS)
echo "$out" | grep -q 'fake:hello' && echo "$out" | grep -q -- '--model haiku' || { echo "FAIL pick: $out"; exit 1; }
out=$(echo x | PICK_SOCK="$d/s" REAL_CLAUDE="$d/fake" "$here/claude-wrapper.sh" -p --model opus)
echo "$out" | grep -q -- '--model opus' && ! echo "$out" | grep -q -- '--effort' || { echo "FAIL passthrough: $out"; exit 1; }
big=$(head -c 70000 /dev/zero | tr '\0' a)
node -e 'const n=require("net");const c=n.createConnection(process.argv[1]);let o="";c.on("data",d=>o+=d);c.on("close",()=>{console.log(o.includes("too_large")?"ok":"FAIL big:"+o)});c.on("error",()=>console.log("ok"));c.end(JSON.stringify({system:"s",prompt:process.argv[2]}))' "$d/s" "$big" | grep -q ok || { echo "FAIL cap"; exit 1; }
echo "PASS"
