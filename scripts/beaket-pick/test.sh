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
# trailing --system-prompt with no value must not crash (set -u)
out=$(echo y | PICK_SOCK="$d/s" REAL_CLAUDE="$d/fake" "$here/claude-wrapper.sh" -p --model haiku --tools "" --system-prompt) || { echo "FAIL trailing"; exit 1; }
echo "$out" | grep -q 'fake:y' || { echo "FAIL trailing out: $out"; exit 1; }
# 플러그인 실제 인자 모양(#1511): 플래그가 섞여도 고르기로 인식해야 한다
out=$(echo p | PICK_SOCK="$d/s" REAL_CLAUDE="$d/fake" "$here/claude-wrapper.sh" -p --model haiku --output-format json --tools "" --setting-sources "" --strict-mcp-config --no-session-persistence --effort low --system-prompt SYS)
echo "$out" | grep -q 'fake:p' || { echo "FAIL plugin shape: $out"; exit 1; }
# unsupported extra arg -> exit 2
rc=0; echo z | PICK_SOCK="$d/s" REAL_CLAUDE="$d/fake" "$here/claude-wrapper.sh" -p --model haiku --tools "" --output-format text >/dev/null 2>&1 || rc=$?
[ "$rc" = 2 ] || { echo "FAIL extra arg rc=$rc"; exit 1; }
# child failure -> client exit 1 (not swallowed by exit(0))
printf '#!/usr/bin/env bash\ncat >/dev/null; exit 3\n' > "$d/bad"; chmod +x "$d/bad"
node "$here/daemon.mjs" "$d/s2" "$d/bad" & dp2=$!
trap 'kill $dp $dp2 2>/dev/null; rm -rf "$d"' EXIT
for i in 1 2 3 4 5 6 7 8 9 10; do [ -S "$d/s2" ] && break; sleep 0.2; done
rc=0; echo w | PICK_SOCK="$d/s2" REAL_CLAUDE="$d/bad" "$here/claude-wrapper.sh" -p --model haiku --tools "" --system-prompt S >/dev/null 2>&1 || rc=$?
[ "$rc" = 1 ] || { echo "FAIL child fail rc=$rc"; exit 1; }
# auto mode: daemon finds claude by PATH, skipping the shim dir
mkdir "$d/bin" "$d/shim"; cp "$d/fake" "$d/bin/claude"; cp "$here/claude-wrapper.sh" "$d/shim/claude"; cp "$here/client.mjs" "$d/shim/"
PATH="$d/shim:$d/bin:$PATH" PICK_SHIM_DIR="$d/shim" node "$here/daemon.mjs" "$d/s3" auto & dp3=$!
trap 'kill $dp $dp2 $dp3 2>/dev/null; rm -rf "$d"' EXIT
for i in 1 2 3 4 5 6 7 8 9 10; do [ -S "$d/s3" ] && break; sleep 0.2; done
out=$(echo a | PATH="$d/shim:$d/bin:$PATH" PICK_SOCK="$d/s3" "$d/shim/claude" -p --model haiku --tools "" --system-prompt S)
echo "$out" | grep -q 'fake:a' || { echo "FAIL auto pick: $out"; exit 1; }
out=$(echo b | PATH="$d/shim:$d/bin:$PATH" PICK_SOCK="$d/s3" "$d/shim/claude" -p --model opus)
echo "$out" | grep -q -- '--model opus' || { echo "FAIL auto passthrough: $out"; exit 1; }
echo "PASS"
