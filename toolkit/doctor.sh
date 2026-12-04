#!/usr/bin/env bash
# Checks what spielbot needs. With --fix, installs what needs no password (npm deps, Chromium for Playwright,
# the agent skills pinned in skills-lock.json).
# Exit code 0 when every required item is present. Optional items only warn.
# Never installs system packages (that needs sudo): it prints the command for the user instead.
set -uo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
fix=false; [ "${1:-}" = "--fix" ] && fix=true
missing=0
ok()   { printf '  ok    %s\n' "$1"; }
bad()  { printf '  MISS  %s -> %s\n' "$1" "$2"; missing=$((missing + 1)); }
warn() { printf '  opt   %s -> %s\n' "$1" "$2"; }

echo "required"
if command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; then ok "node $(node -v)"
else bad "node >= 22" "install from https://nodejs.org or with nvm/fnm"; fi
for t in ffmpeg ffprobe; do command -v $t >/dev/null && ok "$t" || bad "$t" "sudo apt install ffmpeg  (macOS: brew install ffmpeg)"; done
command -v python3 >/dev/null && ok "python3" || bad "python3" "install Python 3.12+"
command -v uv >/dev/null && ok "uv" || bad "uv" "curl -LsSf https://astral.sh/uv/install.sh | sh"

HF="$ROOT/node_modules/.bin/hyperframes"; [ -n "${HYPERFRAMES_VERSION:-}" ] && HF="npx --yes hyperframes@$HYPERFRAMES_VERSION"
deps() { [ -x "$ROOT/node_modules/.bin/skills" ] && [ -d "$ROOT/node_modules/playwright-core" ] && [ -d "$ROOT/node_modules/gsap" ] && [ -d "$ROOT/node_modules/lucide-static" ] && [ -x "$ROOT/node_modules/.bin/hyperframes" ]; }
if deps; then ok "npm dependencies"
elif $fix; then (cd "$ROOT" && npm install --silent) && deps && ok "npm dependencies (installed)" || bad "npm dependencies" "cd $ROOT && npm install"
else bad "npm dependencies" "cd $ROOT && npm install   (or: spielbot doctor --fix)"; fi

if [ -d "$ROOT/node_modules/playwright-core" ]; then
    exe=$(cd "$ROOT" && node -e "import('playwright-core').then(m => console.log(m.chromium.executablePath()))" 2>/dev/null)
    if [ -n "$exe" ] && [ -x "$exe" ]; then ok "chromium for playwright"
    elif $fix; then (cd "$ROOT" && npx playwright-core install chromium) && ok "chromium (installed)" || bad "chromium" "cd $ROOT && npx playwright-core install chromium"
    else bad "chromium for playwright" "cd $ROOT && npx playwright-core install chromium   (or: spielbot doctor --fix)"; fi
fi

# Agent skills from package.json "skills", pinned by skills-lock.json (.agents/skills, linked into .claude/skills).
SKILLS_SYNC=(npx --no-install skills experimental_sync -y --frozen-lockfile -a claude-code)
skills_ok() { (cd "$ROOT" && node -e 'const fs=require("fs"); const l=Object.keys(require("./skills-lock.json").skills);
    process.exit(l.every(n => fs.existsSync(`.agents/skills/${n}/SKILL.md`) && fs.existsSync(`.claude/skills/${n}/SKILL.md`)) ? 0 : 1)' 2>/dev/null); }
if skills_ok; then ok "agent skills"
elif $fix && deps; then (cd "$ROOT" && "${SKILLS_SYNC[@]}" >/dev/null 2>&1) && skills_ok && ok "agent skills (installed)" || bad "agent skills" "cd $ROOT && bin/spielbot skills sync"
else bad "agent skills" "cd $ROOT && bin/spielbot skills sync   (or: spielbot doctor --fix)"; fi

if v=$($HF --version 2>/dev/null | tail -1) && [ -n "$v" ]; then ok "hyperframes $v"
else bad "hyperframes" "cd $ROOT && npm install   (with HYPERFRAMES_VERSION set: check access to the npm registry)"; fi

echo "optional"
if command -v heygen >/dev/null; then ok "heygen CLI (music catalog)"
else warn "heygen CLI" "only for background music: curl -fsSL https://static.heygen.ai/cli/install.sh | bash"; fi
if $HF auth status 2>/dev/null | grep -q '^Account:'; then ok "hyperframes sign-in (music catalog)"
else warn "hyperframes sign-in" "only for background music; the user runs: ! bin/spielbot hf auth login"; fi
[ -n "${ELEVENLABS_API_KEY:-}" ] && ok "ELEVENLABS_API_KEY set (paid voice)" || warn "ELEVENLABS_API_KEY" "only for the paid voice; the user runs: ! export ELEVENLABS_API_KEY=..."

# The fframes engine (project.json "engine": "fframes") builds the video as a Rust crate, FFmpeg included.
PATH="$HOME/.cargo/bin:$PATH"
if command -v cargo >/dev/null; then ok "cargo $(cargo --version | cut -d' ' -f2) (fframes engine)"
else warn "cargo" "only for the fframes engine: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"; fi
if [ "$(uname)" = Linux ]; then
    need=(); command -v nasm >/dev/null || need+=(nasm); command -v clang >/dev/null || need+=(clang libclang-dev)
    pkg-config --exists x264 2>/dev/null || need+=(libx264-dev)
    [ ${#need[@]} -eq 0 ] && ok "build tools for FFmpeg (fframes engine)" || warn "${need[*]}" "only for the fframes engine: sudo apt install ${need[*]} pkg-config"
fi

echo
[ $missing -eq 0 ] && echo "ready" || echo "$missing required item(s) missing"
exit $missing
