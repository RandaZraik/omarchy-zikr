# Zikr for Omarchy

Adhkar and du'a for the Omarchy bar.

![Zikr open from the Omarchy bar](preview.png)

## Install

```bash
omarchy plugin add https://github.com/RandaZraik/omarchy-zikr --enable
```

Left-click the bar text to open the reader. Right-click it for the next zikr.

## Features

- 456 Arabic adhkar and supplications with their source contexts and references.
- Context-aware morning, evening, after-prayer, sleep, and general rotations.
- Source references, available grading notes, repetition counts, and chapters.
- Repetition counter, favorites, and saved progress.
- Personal adhkar with editing, scheduled rotation, and clipboard backup.
- Search the full library or filter by favorites, personal entries, and reading collections.
- English translations and transliterations where available.
- Sequential or no-repeat shuffle order with optional timed rotation.
- Optional chapter context plus Arabic, translation, bilingual, chapter, and compact bar formats.
- Horizontal and vertical bars, anchored or centered panels, and custom fonts.
- Works without a network connection and has no analytics.

## Controls

| Where | Action |
|---|---|
| Bar left-click | Open or close reader |
| Bar right-click / scroll down | Next |
| Bar scroll up | Previous |
| Bar middle-click | Pause or resume timed rotation |
| Counter button / `Space` / `↓` | Count one repetition |
| `←` / `P`, `→` / `N` | Previous / next |
| `C` | Copy Arabic and source; English mode also includes an available translation |
| `F` | Toggle favorite |
| `G` | Open the reading-collection picker |
| `/` | Open and focus the library search |
| `Esc` | Close; in library search, clear the search first |

Favorites and the current counter are saved across restarts. Navigating to
another entry starts its counter at zero. Choose `Favorites` to read or rotate
only the entries you starred. Arabic mode keeps the reader Arabic-only;
English mode shows a translation where one is available.

Use the `+` button in the library to add a personal zikr. Personal entries are
kept separately from the built-in referenced collection. The adjacent arrow
buttons copy or import a versioned personal-library backup through the clipboard.

## Options

Change every option from Settings in the popup, Omarchy's bar editor, or
`omarchy bar set`.

| Setting key | Choices / range | Default |
|---|---|---|
| `language` | `Auto`, `English`, `العربية` | `العربية` |
| `numerals` | `Native`, `Latin` | `Native` |
| `collection` | `All`, `Automatic`, `Favorites`, `Personal`, `Morning`, `Evening`, `Purification`, `Home`, `Mosque`, `Prayer`, `After prayer`, `Sleep`, `Hardship`, `Protection`, `Illness and loss`, `Debt`, `Food and fasting`, `Travel`, `Marriage and children`, `Wind and rain`, `Hajj and Umrah`, `Forgiveness`, `Praise`, `Remembrance`, `Quranic`, `Jawami` | `Automatic` |
| `order` | `Sequential`, `Shuffle` | `Shuffle` |
| `barFormat` | `Arabic`, `Translation`, `Both`, `Chapter`, `Compact`; English text appears only in English mode | `Arabic` |
| `maxCharacters` | Bar text width, 12–160 characters | 72 |
| `showContext` | Prefix the bar text with its specific chapter: on / off | On |
| `interval` | `Manual`, `1 minute`, `2 minutes`, `5 minutes`, `15 minutes`, `30 minutes`, `1 hour` | `2 minutes` |
| `pauseWhileOpen` | On / off | On |
| `showCounter` | On / off | On |
| `showTranslation` | Show available English in English mode: on / off | On |
| `showTransliteration` | Show transliteration in English mode: on / off | Off |
| `showSource` | On / off | Off |
| `panelPosition` | `Anchored`, `Centered` | `Anchored` |
| `textSize` | `Small`, `Medium`, `Large` | `Medium` |
| `fontFamily` | Bar and interface font; empty uses Noto Sans Arabic for Arabic bar text | Empty |
| `arabicFontFamily` | Any installed Arabic font; empty uses Noto Naskh Arabic | Empty |

Example:

```bash
omarchy bar set io.github.randazraik.zikr language العربية
omarchy bar set io.github.randazraik.zikr collection Morning
```

## Update or remove

```bash
omarchy plugin update io.github.randazraik.zikr
omarchy plugin remove io.github.randazraik.zikr
```

## License

GPL-3.0-only. See [LICENSE](LICENSE).
