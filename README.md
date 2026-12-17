# اسأل الظاهرة

Question box for الأستاذ عصام الشمري's courses. Each course has its own link (`/c/<slug>`); students enter their name, send a question (text, optional images) and read replies in their inbox. The admin (`/admin`) sees questions by course, marks them «نجاوبها بالبث» (they appear in the live list, grouped by course), marks them answered on the live, or replies.

- Node 22 + Express + PostgreSQL (`pg`). Tables are created on boot inside schema `PGSCHEMA` (default `ask`).
- Env: `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, optional `PGSCHEMA`, `PGSSL=1`.
- `npm start`.
