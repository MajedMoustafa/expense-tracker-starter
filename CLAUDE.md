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
```

No test framework is set up.

## Architecture

The whole app is one component, `src/App.jsx`, styled by `src/App.css` (`src/index.css` holds only the reset and body styles). There is no backend, router, or persistence: transactions live in `useState`, seeded with hardcoded sample data, so a page reload discards anything added.

- Totals and the filtered list are derived from `transactions` on every render, not stored in state. The summary totals always cover all transactions, regardless of the active filters.
- A transaction is `{ id, description, amount, type, category, date }`, where `type` is `"income"` or `"expense"` and `date` is a `YYYY-MM-DD` string. `amount` is meant to be positive, with the displayed sign coming from `type`, but the form doesn't enforce this.
- `amount` is stored as a number. Form inputs hold strings, so `handleSubmit` converts with `Number()`; keep that conversion, or the `+` in the total reducers will concatenate instead of adding.
