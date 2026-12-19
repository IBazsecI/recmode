<div align="center">

# recmode

**One key to make your Linux desktop safe to record or share.**

Hides your password manager, chats, inbox and bank tabs · silences notifications · keeps the screen awake.<br>
Press the key again and everything goes back exactly where it was.

For **Hyprland** (classic and Lua config). Free and open source.

</div>

---

## Why

You start a screen recording or a screen share, and three seconds in a Telegram message pops up.
Or your password manager is sitting on another workspace and you switch to it by accident.
Or the browser tab you share is your Gmail.

Mac has paid apps for this. Linux had nothing simple. So I built it.

## What it does

| When you turn it on | When you turn it off |
|---|---|
| Moves private windows (by app or by window title) to a hidden workspace | Moves each one back to the workspace it came from |
| Keeps hiding new private windows that open while you record | Stops watching |
| Turns on Do Not Disturb (mako, swaync, dunst, fnott, Omarchy) | Turns it off again |
| Blocks screen lock and sleep | Releases the block |
| Optional: roomier gaps and rounding for nicer footage | Restores your config |

Nothing is closed and nothing leaves your machine. It's one bash script you can read in five minutes.

## Install

```bash
git clone https://github.com/IBazsecI/recmode
cd recmode
./install.sh
```

Needs `hyprctl` and `jq`. `socat` is optional (for hiding windows that open while recording).

Bind it to a key:

```ini
# hyprland.conf
bind = SUPER ALT, R, exec, recmode toggle
```

```lua
-- hyprland.lua (Lua config, Hyprland 0.55+)
hl.bind("SUPER + ALT + R", hl.dsp.exec_cmd("recmode toggle"))
```

## Use

```bash
recmode list     # dry run: which open windows would be hidden?
recmode on       # start recording mode
recmode off      # back to normal
recmode toggle   # what your key runs
recmode status   # on / off
recmode show     # bring hidden windows back, stay in recording mode
recmode config   # path to your config (creates it if missing)
```

## Configure

`~/.config/recmode/config.sh` is plain bash:

```bash
HIDE_CLASS_REGEX='^(1password|bitwarden|keepassxc|signal|org\.telegram\.desktop|discord|slack|thunderbird)$'
HIDE_TITLE_REGEX='(gmail|inbox|outlook|whatsapp|online banking|revolut|paypal)'
DND=1
STAY_AWAKE=1
CLEAN_LOOK=1
ON_HOOK=''    # e.g. hide your bar, start OBS
OFF_HOOK=''
```

Find a window's class with `hyprctl clients | grep class`, then run `recmode list` to check your rules.

## Good to know

- Browsers show only the **active tab** in the window title. A bank tab in the background is not detected; a bank tab in front is.
- `CLEAN_LOOK` restores your look with `hyprctl reload`, which also resets other settings you changed live with `hyprctl`. Set `CLEAN_LOOK=0` if you do that.
- Hidden windows live on `special:recmode`. If something goes wrong, `recmode show` or `hyprctl dispatch togglespecialworkspace recmode` brings them back.

## License

MIT · made by [bazsec](https://github.com/IBazsecI) — I build what I need and share it in public.
