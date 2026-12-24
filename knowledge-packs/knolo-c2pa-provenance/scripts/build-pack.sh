#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUN_DIR="${RUN_DIR:-$(mktemp -d)}"
KN_HOME="$RUN_DIR/home"
TOOLS_DIR="$RUN_DIR/knolo-tools"
SKILLS_DIR="$RUN_DIR/prepared-skills"
EVIDENCE_DIR="$ROOT/evidence"
mkdir -p "$KN_HOME" "$TOOLS_DIR" "$EVIDENCE_DIR"
export HOME="$KN_HOME"

npm install --prefix "$TOOLS_DIR" --no-audit --no-fund \
  @knolo/box@0.1.4 @knolo/mcp@0.2.6 @knolo/cli@6.2.13
export PATH="$TOOLS_DIR/node_modules/.bin:$PATH"

node "$ROOT/scripts/classify-fixtures.mjs"
node --test "$ROOT"/test/*.test.mjs
node "$ROOT/scripts/prepare-skills.mjs" "$SKILLS_DIR"
mkdir -p "$RUN_DIR/managed-skills"

knolo-box init \
  --config "$KN_HOME/box.config.json" \
  --skills "$SKILLS_DIR" \
  --managed-skills "$RUN_DIR/managed-skills" \
  --agent c2pa-reviewer
knolo-box build --config "$KN_HOME/box.config.json"

MCP_CONFIG="$KN_HOME/.knolo/box/knolo-mcp.json"
EXPORT_DIR="$EVIDENCE_DIR/export"
mkdir -p "$EXPORT_DIR"
knolo-box export --config "$KN_HOME/box.config.json" --out "$EXPORT_DIR" --license Apache-2.0
cp "$KN_HOME/.knolo/box/policy.json" "$EXPORT_DIR/policy.json"

node "$ROOT/scripts/run-knolo-smoke.mjs" \
  "$MCP_CONFIG" \
  "$TOOLS_DIR/node_modules/.bin/knolo" \
  "$TOOLS_DIR/node_modules/.bin/knolo-mcp" \
  "$EXPORT_DIR/skills.v5" \
  "$EVIDENCE_DIR"

cp "$KN_HOME/.knolo/box/pins.json" "$EVIDENCE_DIR/box-pins.json"
printf '\nKnolo build, MCP smoke, receipt verify and receipt cite completed.\n'
