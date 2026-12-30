# Zikr for Omarchy

Offline Islamic adhkar and du'a for the Omarchy bar, with Qur'an ayat,
referenced hadith, a searchable reader, and desktop notifications.

![Zikr open from the Omarchy bar](preview.png)

## Install

```bash
omarchy plugin add https://github.com/RandaZraik/omarchy-zikr --enable
```

Zikr works offline without an account. It uses Python 3 (standard library
only) to read local data and Omarchy’s built-in tools for reminders.

## Features

- Morning, evening, after-prayer, sleep, and other adhkar collections.
- Qur'an references, hadith sources and grades, repetition counts, and chapters.
- Search, favorites, repetition counter, and personal adhkar.
- English translations and transliterations where available.
- Sequential or no-repeat shuffled rotation.
- Clickable notifications every 1–59 minutes, hours, or days; daily at 12 PM by default.
- Multiple bar formats, horizontal and vertical layouts, panel positions, and custom fonts.
- Works without a network connection and has no analytics.

## Controls

| Where | Action |
|---|---|
| Bar left-click | Open or close reader |
| Bar right-click / scroll down | Next |
| Bar scroll up | Previous |
| Bar middle-click | Pause or resume timed rotation |
| Desktop notification click | Open the reader on the notified zikr |
| Counter button / `Space` / `↓` | Count one repetition |
| `←` / `P`, `→` / `N` | Previous / next |
| `C` | Copy Arabic and source; English mode also includes an available translation |
| `F` | Toggle favorite |
| `G` | Open the reading-collection picker |
| `/` | Open and focus the library search |
| `Esc` | Close; in library search, clear the search first |

## Customize in Settings

Open the widget and select **Settings** to:

- Choose the adhkar collection and sequential or random order.
- Control what appears in the bar, how often it changes, or switch to icon-only mode.
- Enable or disable notifications and choose their schedule and on-screen duration.
- Adjust the reader, source details, text size, panel position, and fonts.

![Notification schedule in Zikr settings](settings.png)

## Recover saved data

If Zikr shows **Saving paused** or **!**, it couldn't read your saved data.
Zikr leaves both files untouched. Look in Quickshell’s state directory
(`$XDG_STATE_HOME/quickshell/by-shell/<shell-id>/`, usually under `~/.local/state`).

- `omarchy-zikr-state.json` holds progress and favorites (up to 256 KiB).
- `omarchy-zikr-personal.json` holds personal adhkar (up to 4 MiB).

Back up both files. Restore the damaged file from a good copy or fix its
permissions, then click the widget to retry. To reset just that file, move
it out of the directory before retrying. Check that Python 3 is installed
if the problem persists.

## Update or remove

```bash
omarchy plugin update io.github.randazraik.zikr-reader
omarchy plugin remove io.github.randazraik.zikr-reader
```

## License

GPL-3.0-only. See [LICENSE](LICENSE).
