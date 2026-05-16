# Cashflow

A small, illustrated finance app that runs entirely in your browser. Two
independent sections: a **monthly cashflow** view (transactions, baskets,
remaining money) and a **My Assets** view (balances, snapshots, investment
growth chart).

No backend. No accounts. No external APIs. Everything is stored in
`localStorage` under the key `cashflow.v1`.

## Run it locally

No build step. Just open the file:

```
cd Cashflow-ai
open index.html        # macOS
# or double-click index.html
```

If your browser blocks `localStorage` for `file://` URLs, serve the folder
instead:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## File structure

```
Cashflow-ai/
├── index.html    # Layout (Cashflow + My Assets pages)
├── styles.css    # Illustrated styles
├── app.js        # All logic (parser, state, rendering, chart, i18n)
└── README.md
```

## App overview

The app is a **visual monthly cashflow tracker plus an asset tracker**.
Two tabs at the top of the page switch between them. Settings for
**language** and **currency** sit beside the tabs and apply globally.

### 1. Cashflow

Tracks monthly income and spending in a compact, illustrated layout.

- Set your monthly income.
- Type natural entries in the input bar:
  - `20.67 dinner` → Other Spending
  - `1200 rent`     → Rent
  - `15 netflix`    → Subscriptions
  - `80 gas`        → Car / Maintenance
  - `500 invest`    → categorized as Investment
  - `300 saving`    → categorized as Saving
- The Monthly Cash Flow Pocket shows remaining money as gold coins.
  Spending becomes faded gray coins inside the matching basket.
- A negative balance is shown as a single illustrated paper IOU note —
  never as black coins, never with warnings.
- Every transaction is editable (click a row → edit/delete).
- Previous months are automatically archived as summary cards.

### 2. My Assets

Tracks your overall asset balances. Manually controlled — typing here
is the only thing that changes the values.

**Layout**
- **Financial Accounts** row:
  - Left column: Checking and Saving stacked vertically.
  - Right column: a wider **Investment card** that contains both the
    Investment pouch (Total Current Value + Principal subtitle) and the
    Investment Breakdown directly inside it.
- **Physical Assets** row: Cash / Emergency Fund and Real Estate.
- All five values are edited via inline input fields. Changes save
  immediately to `localStorage`.

**Investment**
- Three sub-accounts, each with both Principal and Current Value:
  - Brokerage
  - Tax-Advantaged Account
  - Other Retirement
- The Investment pouch shows the total Current Value (sum of the three)
  with the total Principal underneath in small gray text.

**Total Assets** = Checking + Saving + Cash + Investment + Real Estate.

#### Snapshots

You can record a snapshot of your assets at any time.

- Choose a **Date** (defaults to today; you can pick a past date to
  backfill history).
- Optionally add a short **Note** (max 30 characters) — e.g.
  `bonus`, `market down`.
- Click **Save snapshot**.

Each snapshot stores: date (ISO), formatted date (`YYYY.MM.DD`), Note,
Checking, Saving, Cash, Investment Current Value, Investment Principal,
Real Estate, and Total.

The snapshot list shows every detail directly — no expand/collapse.
Each row reads as:

```
2026.05.02 — Total: $85,000  +$500   "bonus"
Checking $X · Saving $X · Cash $X · Investment $X · Principal $X · Real Estate $X
```

The note appears in italic gray when present and is omitted otherwise.
Each snapshot can be deleted individually (with a confirm prompt).

#### Investment Growth Chart

A simple line chart sits between the Total Assets line and the snapshot
history. It plots two lines from your saved snapshots:

- **Principal** (dashed blue line) — total contributed.
- **Current Value** (solid green line) — total current market value.

You'll see the empty-state message until at least two snapshots exist.

## Settings

A small strip in the top bar controls:

- **Language**: Chinese · English · French · German · Japanese · Korean ·
  Spanish. Translates the visible labels of the app.
- **Currency**: AUD · CAD · CNY · EUR · GBP · JPY · KRW · USD. Changes
  how all amounts are formatted via `Intl.NumberFormat`. **No
  conversion** — the underlying numbers stay the same; only the symbol,
  digit grouping, and decimal convention change. JPY and KRW are shown
  without fractional digits per their convention.

Both settings persist in `localStorage` and apply globally across the
Cashflow and My Assets pages.

## Important: the two sections are independent

**Cashflow and My Assets are not connected.** This is intentional.

- Transactions on the Cashflow page do **not** modify any My Assets value.
- Typing `500 invest` or `300 saving` in Cashflow only categorizes that
  transaction inside the month — it does **not** push to your Investment
  or Saving values on My Assets.
- Cashflow describes monthly behavior. My Assets describes overall
  financial state. They share `localStorage` but never read or write
  each other's data.

If you want your overall assets to reflect a contribution you made this
month, edit the asset value yourself on the My Assets page.

## Reset

To reset everything, clear the `cashflow.v1` key from your browser's
`localStorage`.
