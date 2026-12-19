#!/usr/bin/env bash
# Installs recmode for the current user: ~/.local/bin/recmode + default config.
set -euo pipefail
cd "$(dirname "$0")"

for dep in hyprctl jq; do
  command -v "$dep" >/dev/null || { echo "Missing dependency: $dep"; exit 1; }
done
command -v socat >/dev/null || echo "Note: install socat to also hide private windows that open while recording."

install -Dm755 recmode "$HOME/.local/bin/recmode"
install -Dm644 config.example.sh "$HOME/.local/share/recmode/config.example.sh"
cfg="${XDG_CONFIG_HOME:-$HOME/.config}/recmode/config.sh"
[[ -f $cfg ]] || install -Dm644 config.example.sh "$cfg"

echo "Installed: ~/.local/bin/recmode"
echo "Config:    $cfg"
echo
echo "Bind it to a key (SUPER+ALT+R here):"
echo '  hyprland.conf : bind = SUPER ALT, R, exec, recmode toggle'
echo '  hyprland.lua  : hl.bind("SUPER + ALT + R", hl.dsp.exec_cmd("recmode toggle"))'
echo
echo "Check what would be hidden right now:  recmode list"
