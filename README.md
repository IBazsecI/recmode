<div align="center">

# recmode

**One key to make your Linux desktop safe to record or share.**

Pixelates your chats and inbox, blacks out your password manager and bank, masks your name, emails and card numbers.<br>
**Only in the recording**, your own screen stays normal. Press the key again and everything is back.

For **Hyprland** (classic and Lua config). Free and open source.

</div>

---

## Why

You start a screen recording or a screen share, and three seconds in a Telegram message pops up.
Or your password manager is sitting on another workspace and you switch to it by accident.
Or the browser tab you share is your Gmail.

Mac has paid apps for this. Linux had nothing simple. So I built it.

## What it does

**Your screen stays as it is. Only the recording changes.**

| In the recording | On your screen |
|---|---|
| **Chats and mail are pixelated** (WhatsApp, Telegram, Signal, Discord, Slack, Thunderbird, Gmail…). Viewers see you open WhatsApp, nobody can read a name or a message | Normal |
| **Password managers and bank pages are black** | Normal |
| **Your name, address, emails, card numbers and IBANs are blacked out** in every other app (terminal, editor, PDF…) | Normal |
| New windows are covered until they have been read once | Normal |
| No notifications pop up (Do Not Disturb: mako, swaync, dunst, fnott, Omarchy) | Silenced |
| Screen lock and sleep are blocked | Stay awake |

Turn it off and everything is exactly as before. Nothing is closed, and nothing leaves your machine:
screen reading (Tesseract OCR) runs locally and the captures go through pipes, never to disk.

### How it works

- **Black windows** use Hyprland's own `no_screen_share` property: the compositor itself sends black to
  OBS and to screen shares (Zoom, Meet, Discord). No delay.
- **Pixelation and text masks** are drawn by OBS, on top of your screen capture, through a browser source
  (`recmode mask`) that recmode adds and positions for you over obs-websocket. It also finds out which OBS
  capture shows which monitor.
- **No leaks while switching:** recmode delays the screen capture in OBS by 300 ms and pauses Hyprland's
  workspace animations, so a mask is always in place before the picture it covers reaches the recording.

## Install

```bash
git clone https://github.com/IBazsecI/recmode
cd recmode
./install.sh
```

Needs `hyprctl`, `jq` and `grim`. For the recording masks also `tesseract` (with `tesseract-data-eng`, plus
your language, e.g. `tesseract-data-tur`) and OBS Studio 28+ with its WebSocket server turned on
(*Tools → WebSocket Server Settings → Enable*). `socat` is optional (watching for windows that open while recording).

Then put your own words in `~/.config/recmode/words.txt`, one per line: your name, address, customer numbers.
The file is created with permissions `600` and stays on your machine.

Bind it to a key:

```ini
# hyprland.conf
bind = SUPER ALT, R, exec, recmode toggle
```

```lua
-- hyprland.lua (Lua config, Hyprland 0.55+)
hl.bind("SUPER + ALT + R", hl.dsp.exec_cmd("recmode toggle"))
```

### OBS setup (once)

1. Enable the WebSocket server in OBS (password on). recmode reads it from OBS's own config file.
2. Use a **Screen Capture (PipeWire)** source and pick a **screen** in the selector, not a window.
3. Turn recmode on. It adds `recmode mask` on top of the scene and a 300 ms `recmode delay` filter on the
   capture; the filter is removed again when you turn it off.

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
# black in the recording
HIDE_CLASS_REGEX='^(1password|bitwarden|keepassxc|org\.keepassxc\.keepassxc)$'
HIDE_TITLE_REGEX='(1password|bitwarden|keepass|online banking|revolut|paypal)'
# pixelated in the recording
PIXELATE_CLASS_REGEX='^(signal|org\.telegram\.desktop([._].*)?|discord|slack|thunderbird|whatsapp.*)$'
PIXELATE_TITLE_REGEX='(whatsapp|gmail|inbox|outlook|proton mail|messenger|telegram web|discord)'
MASK_SCREEN=1      # pixelation + text masks in OBS (0 = only black windows)
DELAY_MS=300       # how late OBS shows the screen, so masks are always first
NO_ANIMATIONS=1    # no sliding workspaces while recording
DND=1
STAY_AWAKE=1
CLEAN_LOOK=1
ON_HOOK=''         # e.g. start OBS recording
OFF_HOOK=''
```

Find a window's class with `hyprctl clients | grep class`, then run `recmode list` to check your rules.
Browsers put the active tab's title in the window title, so a WhatsApp or Gmail tab is caught by the title rules.

## Good to know

- **Record a screen, not a window.** The masks are placed over a screen capture. A window capture shows nothing of them.
- Text that appears in a window that is already open (a new chat message, `cat` in a terminal) is read within
  about half a second; the 300 ms delay hides most of that. New windows, switching workspaces and scrolling are covered.
- Pixelated and black windows are decided by the app or the window title. A background browser tab is not in the
  title; the tab in front is.
- With the delay on, your microphone is 300 ms ahead of the picture. For voice-over screen recordings you won't
  notice; with a face cam, add the same delay to the mic (*Advanced Audio Properties → Sync Offset*).
- `CLEAN_LOOK` and `NO_ANIMATIONS` are undone with `hyprctl reload`, which also resets settings you changed live
  with `hyprctl`. Set both to `0` if you rely on that.
- Without OBS (or with `MASK_SCREEN=0`) chats and mail are blacked out instead of pixelated.
- `browser/` has an optional Firefox add-on that masks inside web pages on your own screen too. recmode does not need it.

## License

MIT · made by [bazsec](https://github.com/IBazsecI) — I build what I need and share it in public.
