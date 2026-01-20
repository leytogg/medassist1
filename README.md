# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# MedAssist — Monorepo

This repository is organized as a monorepo with two packages:

- `frontend/` — React + Vite app
- `backend/` — Express API

## Quick start ✅

1. Install all dependencies:

   npm run install:all

2. Run backend and frontend for development (runs both processes on Linux):

   npm run start

3. Backend Swagger UI: http://localhost:5000/api-docs

Frontend dev server typically runs on http://localhost:5173

## Scripts

- `npm run install:all` — install dependencies in root, backend and frontend
- `npm run start` — start backend and frontend (dev)
- `npm run start:backend` — start backend only
- `npm run start:frontend` — start frontend only
- `npm run build` — build frontend

## Configuration

Create a `.env` file in the repository root or in `backend/` with required env vars:

- `DATABASE_URL` — Postgres connection string
- `JWT_SECRET` — secret for signing JWT

## Notes

- The legacy top-level `src/` folder is deprecated. Use `frontend/` and `backend/` for active development.
- Backend CORS is enabled for local development; restrict this in production.
- Пацієнти тепер прив'язані до лікаря через поле `doctor_id` у таблиці `patients`. Якщо пацієнта створює адміністратор, потрібно вказати `doctorId`.
- У фронтенді та документації замінено згадки про "AI"/"ШІ" на **"Система аналізу"**.

---
