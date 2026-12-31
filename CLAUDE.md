# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Starter project for a Claude Code course: a small React 19 + Vite expense tracker in plain JavaScript (no TypeScript). Per the README, it **intentionally** contains a bug, poor UI, and messy code, which are fixed step by step during the course. Point out problems you notice, but don't fix them as a side effect of unrelated work.

## Commands

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the production build
npm run lint     # ESLint over the whole repo
npm test         # run all tests once
```

Tests use Vitest with Testing Library in jsdom and live next to the code (`src/App.test.jsx`). Run one with `npx vitest run -t "part of the test name"`.

`/deploy` (`.claude/skills/deploy`) runs the tests and the production build, then pushes the current commit to the `staging` branch.

## Architecture

`src/App.jsx` owns the `transactions` state and passes it to `Summary` (totals), `SpendingChart` (pie of expenses per category, drawn with Recharts) and `TransactionList` (filters and table). `TransactionForm` builds a new transaction and hands it to `App` through `onAdd`; `TransactionList` asks for confirmation, then deletes through `onDelete`. Form fields and filters are local state in their own components, and the shared category list and category colors are in `src/categories.js` (a new category needs both), and currency and date formatting is in `src/format.js`. The summary is styled as a banknote: the line pattern from `src/Guilloche.jsx` is a gauge whose inked part is the share of income left. All component styles are in `src/App.css` (`src/index.css` holds the color variables, reset and body styles). There is no backend, router, or persistence: transactions live in `useState`, seeded with hardcoded sample data, so a page reload discards anything added.

- Totals and the filtered list are derived from `transactions` on every render, not stored in state. `Summary` and `SpendingChart` get the unfiltered `transactions`, so they ignore the active filters.
- A transaction is `{ id, description, amount, type, category, date }`, where `type` is `"income"` or `"expense"` and `date` is a `YYYY-MM-DD` string. `amount` is always positive (the form enforces this and allows cents); the displayed sign comes from `type`.
- `amount` is stored as a number. Form inputs hold strings, so `TransactionForm` converts with `Number()`; keep that conversion, or the `+` in the `Summary` and `SpendingChart` reducers will concatenate instead of adding.
