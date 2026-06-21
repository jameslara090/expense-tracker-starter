# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Production build to dist/
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Architecture

This is a single-file React app (`src/App.jsx`) — there is no router, no state management library, no backend, and no persistence. All state lives in `useState` hooks inside the `App` component and resets on page refresh.

**Data model:** Each transaction has `{ id, description, amount, type, category, date }`. `type` is `"income"` or `"expense"`; `category` is one of `["food", "housing", "utilities", "transport", "entertainment", "salary", "other"]`.

**Known bugs (intentional — this is a course starter project):**
- `amount` is stored as a string, so the `reduce` calls for `totalIncome` and `totalExpenses` do string concatenation instead of numeric addition.
- Transaction #4 ("Freelance Work") is marked `type: "expense"` but its category is `"salary"` — likely should be `"income"`.

**CSS:** All styles are in `src/App.css`. The `.delete-btn` class is defined but the delete button is not yet wired up in the JSX.
