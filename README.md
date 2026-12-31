# CareerTrack

A full-stack internship application organizer. Track opportunities, deadlines, interview stages, offers, and application notes in one workspace.

**Stack:** React 19, TypeScript, JavaScript REST API, SQL (Cloudflare D1 in hosted mode, SQLite in local mode). No paid API keys required. Hosted authentication uses the ChatGPT platform; local development uses an explicitly single-user loopback server.

## Run on your computer

1. Install Node.js 22.13+ (Node 24 LTS recommended) and Git.
2. Extract this project into a folder, open it in VS Code, then open the integrated terminal.
3. Run:

```sh
npm ci
npm test
npm run typecheck
npm run dev
```

Open http://localhost:3000. Click **Load sample data** to explore nine fictional applications. Click **New application** to create your own, or edit existing records. Search and filter on Applications. The database file `careertrack.sqlite` appears locally and survives restarts. Do not commit that file.

For a production-oriented build, run `npm run build`. This bundles the React UI and API into a Worker entrypoint in `dist/server/index.js`.

### Important security distinction

The hosted site uses gateway-provided identity and enforces record ownership on every SQL query. Local development binds to 127.0.0.1 and injects one fixed development identity: it is **not** a deployable authentication solution. Do not expose the local server to the Internet. On another cloud host, integrate a trusted authentication provider and validate signed credentials before accessing user records. Never trust arbitrary browser-supplied identity headers. No passwords or real personal data are included in the source.

## Architecture

```text
Browser (React + TypeScript)
        |
        | HTTP / JSON
        v
REST API (Worker) -- platform-authenticated user ID
        |
        | parameterized SQL + owner condition
        v
D1 database (hosted) / SQLite (local)
```

- `src/main.tsx`: React views, forms, filters and API requests.
- `src/model.ts`: TypeScript records, statuses, and dashboard calculations.
- `src/style.css`: responsive design.
- `worker/api.js`: validation, routing, ownership checks, CRUD, seed operations.
- `drizzle/0000_initial.sql`: database table and owner index.
- `scripts/build.mjs`: esbuild bundle generation; embeds UI assets into the Worker.
- `scripts/local.mjs` and `scripts/sqlite.mjs`: local HTTP server and adapter.
- `tests/api.test.mjs`: tests authentication, validation, CRUD, isolation, sample data, and origin checks.

### API contract

| Method | Path | Purpose |
|---|---|---|
| GET | /api/me | Current authenticated account |
| GET | /api/applications | List this user's applications |
| POST | /api/applications | Create an application |
| PUT | /api/applications/:id | Update owned application |
| DELETE | /api/applications/:id | Delete owned application |
| POST | /api/demo | Load nine fictional example records |
| DELETE | /api/demo | Remove only demo records |

Each record has a UUID, owner identifier, company, role, status, location, listing URL, applied date, deadline, notes, sample marker, and timestamps. The API returns 401 without identity, 400 for invalid inputs, and 404 when a record is missing or belongs to another user.

### Why this stack?

React and TypeScript match the original plan. ChatGPT Sites hosts JavaScript Workers with D1 (SQLite-compatible SQL), rather than native Python servers or raw TCP PostgreSQL. To keep the hosted app working and free of external credentials, this starter uses JavaScript for the API and D1. A migration to FastAPI + PostgreSQL would preserve the REST contract and UI while rewriting the route handlers, auth validation, migration dialect, and SQL repository. The local adapter lets you practice the same data flow without a cloud account.

## Publish your own GitHub repo

Create an empty public repository called `careertrack` in GitHub. In the extracted project folder, run:

```sh
git init -b main
git add .
git commit -m "Initial CareerTrack application"
git remote add origin https://github.com/Yus5G/careertrack.git
git push -u origin main
```

GitHub may ask you to sign in. Do not upload local databases, API keys, environment files or private application data. Review the code before publishing. This will create a code portfolio, not automatically deploy an external website.

## Tests

`npm test` runs five automated backend tests against a real in-memory SQLite database. `npm run typecheck` validates frontend TypeScript. Tests use simulated identities, not real production sign-in. For manual UI QA, add/edit/delete records, refresh the browser, check filtered results and deadlines, then load/remove demo data.

## Learn and customize

Start with the status badge component in `src/main.tsx`. Change the color in `src/style.css`, reload the app, and commit the change. Next, add a new date field or priority to the Draft type, form, schema migration, validation, and API. Run tests. This will demonstrate how client, API and database work together.

### Interview prompts

- **What is full-stack?** The React interface calls a backend via HTTP. The backend validates input and runs SQL; the database persists records.
- **How does authorization work?** Authentication identifies the user. Authorization restricts every read, update, and delete to an owner ID derived from trusted server-side identity.
- **How do you prevent SQL injection?** Bind validated values into parameterized statements instead of concatenating user input into SQL.
- **How do analytics work?** Current records are grouped by status on the client. These are current pipeline counts, not historical conversion rates or predictions.
- **What would you improve?** Add pagination, status event history, server-side aggregate queries, automated browser tests, and a robust auth layer if migrating away from Sites.

## Attribution

This is an AI-assisted starter project. Read, run, modify, and test it yourself before describing it in interviews or claiming independent authorship. Add screenshots, your own features, and a development log to demonstrate your contribution.
