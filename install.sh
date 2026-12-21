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

# Recording mask (reads the screen, blacks out private text in OBS only)
install -Dm755 mask/recmode-mask "$HOME/.local/share/recmode/mask/recmode-mask"
words="${XDG_CONFIG_HOME:-$HOME/.config}/recmode/words.txt"
if [[ ! -f $words ]]; then
  mkdir -p "$(dirname "$words")"
  printf '%s\n' "# One per line: your name, address, personal code, account numbers." \
    "# Masked on screen and in the browser while recmode is on. Stays on this machine." >"$words"
  chmod 600 "$words"
fi

# Browser guard helper (lets the Firefox extension know when recmode is on)
install -Dm755 native/recmode-native-host "$HOME/.local/share/recmode/recmode-native-host"
host_json=$(printf '{\n  "name": "recmode",\n  "description": "recmode state for the recmode guard extension",\n  "path": "%s",\n  "type": "stdio",\n  "allowed_extensions": ["recmode-guard@bazsec"]\n}\n' "$HOME/.local/share/recmode/recmode-native-host")
for d in "$HOME/.mozilla/native-messaging-hosts" "${XDG_CONFIG_HOME:-$HOME/.config}/mozilla/native-messaging-hosts" "$HOME/.librewolf/native-messaging-hosts"; do
  mkdir -p "$d" && printf '%s' "$host_json" >"$d/recmode.json"
done

echo "Installed: ~/.local/bin/recmode"
echo "Config:    $cfg"
echo
echo "Bind it to a key (SUPER+ALT+R here):"
echo '  hyprland.conf : bind = SUPER ALT, R, exec, recmode toggle'
echo '  hyprland.lua  : hl.bind("SUPER + ALT + R", hl.dsp.exec_cmd("recmode toggle"))'
echo
echo "Check what would be hidden right now:  recmode list"
echo
echo "Browser guard (masks your name, emails, cards, bank/payment pages): install browser/ in Firefox, see README."
