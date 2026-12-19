<p align="center">
  <img src="extension/icons/icon128.png" width="96" alt="Hostel Blocker icon">
</p>

<h1 align="center">Hostel Blocker for Booking.com</h1>

<p align="center">
  <b>You searched for a room, not a bunk bed.</b><br>
  One switch. Every hostel and dorm bed gone from your Booking.com results.
</p>

<p align="center">
  <a href="https://github.com/danduma/hostelblocker/releases/latest/download/hostelblocker.zip"><b>⬇ Download Hostel Blocker</b></a>
</p>

---

## Sort by price, get a wall of dorms

Search Barcelona, sort by lowest price, and here's what Booking.com gives you:

| Without Hostel Blocker | With Hostel Blocker |
| --- | --- |
| ![Booking.com results full of 10- and 16-bed dorms](docs/before.png) | ![The same search showing only private rooms](docs/after.png) |
| "Bed in 10-Bed Mixed Dormitory Room"<br>"Single Bed in 16-Bed Mixed Dormitory Room"<br>…and 63 more just like them | Private rooms, from the very first result |

In that search, **the 65 cheapest results were all hostels.** Scrolling past them takes minutes. Hostel Blocker clears them out before the page even shows them.

## What it does

- **Removes every property Booking.com itself lists as a hostel.** It uses Booking's own property type, so it doesn't guess from names and doesn't miss "Generator", "Clink" or "Flying Pig".
- **Removes dorm beds anywhere.** Hotels and guesthouses that sell "Bed in 6-Bed Dormitory Room" go too.
- **Keeps loading results for you.** If an entire page of results was hostels, it fetches the next page so you never end up looking at an empty list.
- **Works with infinite scroll**, filters, sorting, every city, every currency.
- **One switch.** Click the icon to turn it on or off. The page updates instantly.

<p align="center"><img src="docs/popup.png" width="252" alt="The Hostel Blocker popup: a single 'Hide hostels' switch"></p>

## Private by design

Hostel Blocker makes no network requests of its own and collects nothing. Everything happens inside your browser tab. The only thing it stores is whether the switch is on or off. The whole extension is under 200 lines of plain code, so you can read every line in a few minutes.

## Install in 60 seconds

1. **[Download hostelblocker.zip](https://github.com/danduma/hostelblocker/releases/latest/download/hostelblocker.zip)** and unzip it.
2. Open **`chrome://extensions`** in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped `hostelblocker` folder.
5. Search on [booking.com](https://www.booking.com). That's it: the hostels are gone.

Works in Chrome, Edge, Brave, Arc, Opera and any other Chromium browser. Click the puzzle-piece icon and pin Hostel Blocker to keep the switch one click away.

**From source:** `git clone https://github.com/danduma/hostelblocker` and load the `extension` folder in step 4.

## How it works

Booking.com's search page carries a property type for every result (type `203` is hostel). Hostel Blocker reads it from the page data and from each batch of results Booking loads as you scroll, then hides those cards. It also hides any card whose offered room is a dorm bed.

| File | Job |
| --- | --- |
| [`page-hook.js`](extension/page-hook.js) | Collects each property's type from the page data and from results loaded later |
| [`content.js`](extension/content.js) | Hides hostel and dorm cards, keeps results loading |
| [`popup.html`](extension/popup.html) | The on/off switch |

## License

MIT
