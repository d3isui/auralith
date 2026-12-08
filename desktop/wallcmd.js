/* Auralith — OS commands for setting the wallpaper and listing displays. Shared by the page and the Electron main process. */
(function (root) {
  const b64utf16 = s => { if (typeof Buffer !== 'undefined') return Buffer.from(s, 'utf16le').toString('base64'); let bin = ''; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); bin += String.fromCharCode(c & 255, c >> 8); } return btoa(bin); };
  const psq = s => "'" + String(s).replace(/'/g, "''") + "'";
  const WallCmd = {
    /* Windows: style 22 = Span (one image across all monitors), 10 = Fill. */
    winSet(file, span) {
      const ps = [
        "$ErrorActionPreference='Stop'",
        "Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class AuraWp { [DllImport(\"user32.dll\", CharSet=CharSet.Unicode, SetLastError=true)] public static extern int SystemParametersInfo(int a, int b, string c, int d); }'",
        "Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name WallpaperStyle -Value " + (span ? "'22'" : "'10'"),
        "Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name TileWallpaper -Value '0'",
        "if ([AuraWp]::SystemParametersInfo(20, 0, " + psq(file) + ", 3) -eq 0) { throw 'SystemParametersInfo failed' }"
      ].join('; ');
      return { cmd: 'powershell.exe', args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', b64utf16(ps)] };
    },
    winDisplays() {
      const ps = "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::AllScreens | ForEach-Object { '{0}|{1}|{2}|{3}|{4}' -f $_.DeviceName,$_.Bounds.X,$_.Bounds.Y,$_.Bounds.Width,$_.Bounds.Height }";
      return { cmd: 'powershell.exe', args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', b64utf16(ps)] };
    },
    parseWinDisplays(out) { return out.split(/\r?\n/).map(l => l.trim().split('|')).filter(a => a.length == 5 && +a[3] > 0).map((a, i) => ({ name: a[0].replace(/^\\\\\.\\/, '') || 'Display ' + (i + 1), x: +a[1], y: +a[2], w: +a[3], h: +a[4] })); },
    /* Linux: one POSIX script that picks the right tool for the running desktop. $1 = file, $2 = zoom|spanned */
    linuxScript: [
      'f="$1"; m="$2"; u="file://$f"',
      'd="$(printf %s "${XDG_CURRENT_DESKTOP:-}:${DESKTOP_SESSION:-}:${XDG_SESSION_DESKTOP:-}" | tr "[:upper:]" "[:lower:]")"',
      'gs() { gsettings set "$1" "$2" "$3"; }',
      'case "$d" in',
      '  *cinnamon*) gs org.cinnamon.desktop.background picture-uri "$u" && gs org.cinnamon.desktop.background picture-options "$m" ;;',
      '  *mate*) gs org.mate.background picture-filename "$f" && gs org.mate.background picture-options "$m" ;;',
      '  *deepin*) gs com.deepin.wrap.gnome.desktop.background picture-uri "$u" ;;',
      '  *gnome*|*unity*|*budgie*|*pop*|*ubuntu*|*pantheon*|*cosmic*) gs org.gnome.desktop.background picture-uri "$u" && { gs org.gnome.desktop.background picture-uri-dark "$u" 2>/dev/null || true; } && gs org.gnome.desktop.background picture-options "$m" ;;',
      '  *kde*|*plasma*) plasma-apply-wallpaperimage "$f" ;;',
      '  *xfce*|*xubuntu*) ok=1; for p in $(xfconf-query -c xfce4-desktop -l | grep -E "last-image$"); do xfconf-query -c xfce4-desktop -p "$p" -s "$f" && ok=0; done; exit $ok ;;',
      '  *lxqt*) pcmanfm-qt --set-wallpaper "$f" --wallpaper-mode=zoom ;;',
      '  *lxde*) pcmanfm --set-wallpaper "$f" --wallpaper-mode=crop ;;',
      '  *sway*) swaymsg output "*" bg "$f" fill ;;',
      '  *hyprland*) hyprctl hyprpaper preload "$f" && hyprctl hyprpaper wallpaper ",$f" ;;',
      '  *) if command -v feh >/dev/null 2>&1; then if [ "$m" = spanned ]; then feh --no-xinerama --bg-fill "$f"; else feh --bg-fill "$f"; fi',
      '     elif command -v swaybg >/dev/null 2>&1; then (swaybg -i "$f" -m fill >/dev/null 2>&1 &) ',
      '     elif command -v gsettings >/dev/null 2>&1; then gs org.gnome.desktop.background picture-uri "$u" && gs org.gnome.desktop.background picture-options "$m"',
      '     else echo "No supported wallpaper tool found for desktop: $d" >&2; exit 3; fi ;;',
      'esac'
    ].join('\n'),
    linuxSet(file, span) { return { cmd: 'sh', args: ['-c', WallCmd.linuxScript, 'sh', file, span ? 'spanned' : 'zoom'] }; },
    linuxDisplays() { return { cmd: 'sh', args: ['-c', 'xrandr --listmonitors 2>/dev/null || true'] }; },
    parseXrandr(out) { const r = []; out.split('\n').forEach(l => { const m = l.match(/^\s*\d+:\s+\+?\*?(\S+)\s+(\d+)\/\d+x(\d+)\/\d+\+(-?\d+)\+(-?\d+)/); if (m) r.push({ name: m[1], w: +m[2], h: +m[3], x: +m[4], y: +m[5] }); }); return r; },
    macSet(file) { return { cmd: 'osascript', args: ['-e', 'tell application "System Events" to tell every desktop to set picture to POSIX file ' + JSON.stringify(file)] }; },
    set(platform, file, span) { return platform == 'win32' ? WallCmd.winSet(file, span) : platform == 'darwin' ? WallCmd.macSet(file) : WallCmd.linuxSet(file, span); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = WallCmd; else root.WallCmd = WallCmd;
})(typeof window !== 'undefined' ? window : globalThis);
