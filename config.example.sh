# recmode config — this file is plain bash, sourced by recmode.
# Copy to ~/.config/recmode/config.sh (or run `recmode config`) and edit.

# Windows whose class matches this regex get hidden (case-insensitive).
# Find a window's class with: hyprctl clients | grep class
HIDE_CLASS_REGEX='^(1password|bitwarden|keepassxc|org\.keepassxc\.keepassxc|signal|org\.telegram\.desktop([._].*)?|telegramdesktop|discord|vesktop|slack|thunderbird|org\.gnome\.evolution|element|whatsapp.*)$'

# Windows whose title matches this regex get hidden too.
# Browsers put the current tab's title in the window title, so this catches
# a browser window showing your inbox or your bank.
HIDE_TITLE_REGEX='(gmail|inbox|outlook|proton mail|whatsapp|messenger|1password|bitwarden|online banking|revolut|paypal)'

HIDE_WINDOWS=1   # move matching windows out of sight
WATCH=1          # keep hiding matching windows that open while recording (needs socat)
DND=1            # silence notifications (mako, swaync, dunst, fnott, Omarchy)
STAY_AWAKE=1     # no screen lock or sleep while recording (systemd-inhibit)
CLEAN_LOOK=1     # roomier gaps + rounding; restored with `hyprctl reload` on off
GAPS_IN=10
GAPS_OUT=32
ROUNDING=16
NOTIFY=1         # short notification when switching on/off

# Extra commands to run, e.g. hide your bar or start OBS recording.
ON_HOOK=''       # example: 'pkill -SIGUSR1 waybar'
OFF_HOOK=''      # example: 'pkill -SIGUSR1 waybar'
