# Decisions

## 2026-12-02 — Home link always lands on the landing page

**Decision:** `/` renders the landing page for everyone; it no longer redirects a
signed-in session to `/dashboard`.

**Why:** The header and footer Home links point at `/`. Redirecting signed-in
users made Home appear broken: clicking it left the URL on `/dashboard`, so Home
never looked active and behaved differently logged in vs logged out.

**Alternative considered:** Keep the redirect and special-case the nav link for
signed-in users. Rejected because it hides the mismatch instead of fixing it and
makes every entry point to `/` inconsistent.

## 2026-12-02 — One shared NavLink for header, footer, and mobile menu

**Decision:** Header, mobile menu, and footer render links through
`src/components/nav-link.tsx`, backed by `isActiveLink` in
`src/lib/navigation.ts`. `NavLink` takes class-name strings, not a callback.

**Why:** The footer previously rendered plain `Link`s with no active state, so
`aria-current="page"` was missing there. A shared component keeps the active
state and styling in one place. Strings are required because the footer is a
server component and functions cannot cross the server/client boundary.

**Alternative considered:** Duplicate the active logic in each component.
Rejected because the copies drift — the footer already had.
