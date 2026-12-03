#!/usr/bin/env bash
# Rebuilds (if needed) and serves PlanScan mock on 127.0.0.1:8080, then opens a Cloudflare quick tunnel.
cd "$(dirname "$0")"
[ -d site ] || npx vite build
pgrep -f "vite preview" >/dev/null || nohup npx vite preview --host 127.0.0.1 --port 8080 --strictPort > server.log 2>&1 &
sleep 2
pgrep -f "cloudflared tunnel --url http://127.0.0.1:8080" >/dev/null || nohup cloudflared tunnel --url http://127.0.0.1:8080 > tunnel.log 2>&1 &
sleep 8
grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' tunnel.log | tail -1
