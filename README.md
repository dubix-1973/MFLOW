# Panelio — Vue 3 Admin Dashboard

A dark-mode admin console built with Vue 3 (Composition API), Vue Router, and Pinia.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

To build for production:

```bash
npm run build
```

## Login

The login screen is pre-filled and any password works (`auth.isAuthenticated` is set on submit) — replace `src/views/Login.vue`'s `handleLogin` with a real API call when ready.

## Structure

- `src/stores/` — Pinia stores for orders, users, mcenters, countries, and auth. Each store currently generates mock data with a seeded random generator. Look for the comment in `stores/countries.js` for an example of how to swap in a real API call.
- `src/views/` — one view per nav section: Orders, Users, Mcenters, Countries, Reports, Settings, plus Login.
- `src/layouts/AdminLayout.vue` — sidebar + header shell wrapping all admin pages.
- `src/components/` — reusable Sidebar, TopHeader, DataTable, StatCard, Badge, Modal, FormField, BaseButton.
- `src/router/index.js` — routes and a simple auth guard that redirects to `/login` when logged out.

## Navigation

Order · Users · Mcenters · Countries · Settings · Reports, with Logout pinned to the bottom of the sidebar.

## Connecting a real API

Each store's `actions` currently mutate local mock arrays. Replace the mock generator call in `state()` with an empty array, then add a `fetchAll()` action that calls your API and assigns the result to `this.items`. Call that action from each view's `onMounted` hook.
