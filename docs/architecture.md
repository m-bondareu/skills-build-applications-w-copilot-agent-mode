# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Implement React routes and UI states in `octofit-tracker/frontend/src`, using `src/api/client.ts` for all API URL construction and fetch behavior. Each route must show loading, empty, success, and accessible error/alert states.
- Logic tier decision: Implement Express routes under `/api/` and keep validation and aggregation in explicit service functions in `octofit-tracker/backend/src/services`. Routes should translate known invalid input and missing records into deliberate 4xx responses rather than returning Mongoose cast errors or 500 responses.
- Data tier decision: Define Mongoose-required fields in `octofit-tracker/backend/src/models`, use the shared database configuration, and keep seed records stable and idempotent in `src/scripts/seed.ts`. Seeding must preserve unrelated data and reconcile the demo user's team membership.
- Activity tracking approach: First implement and validate the User, Team, and Activity schemas. Then add `GET /api/activities` and `POST /api/activities` services that validate ObjectIds and existing references, calculate positive points, set `occurredAt`, and return the created/listed records in API-shaped JSON.
- Team management approach: Require team `name` and `mascot`, default `members` to an empty array, and expose list/create routes. Team creation should accept valid member ObjectIds, preserve `name` and `mascot`, and return deliberate 400 responses for missing or invalid input.
- Leaderboard approach: Aggregate activity points by team, sort teams from highest to lowest total, and assign a 1-based rank. The API should return `teamName`, `totalPoints`, and `rank` for each entry.
- Workout suggestions approach: Look up the user by email, derive a focus from fitness goal or recent activity, select matching Workout records, and include a reason for the first recommendation. Return a deliberate 404 or another 4xx response when the email has no matching user.

## Test plan

Run the smallest data-to-presentation sequence below. Add no presentation implementation until the API contract is stable, and rerun the relevant build after the associated tests pass.

1. Data tier: `npm run test:data --prefix octofit-tracker/backend`
   - Red phase: missing required Mongoose fields or broken seed reconciliation means the model/schema implementation or `seed.ts` is incomplete.
   - Green phase: all model validation cases and idempotent seed behavior pass.
2. Logic tier: `npm run test:api --prefix octofit-tracker/backend`
   - Red phase: `501`, empty leaderboard results, or missing workout reasons identify incomplete route/service behavior or invalid API responses.
   - Green phase: activity/team validation and creation, leaderboard ordering, and workout matching all satisfy the API contract.
3. Presentation tier: `npm test --prefix octofit-tracker/frontend`
   - Red phase: routes showing "Implementation pending," missing rendered records, or absent loading/empty/error states indicate presentation or API-client work remains.
   - Green phase: all routes render API data and accessible loading, empty, success, and error states.
4. Backend build: `npm run build --prefix octofit-tracker/backend`
   - Catches Express, Mongoose, and TypeScript type errors after the data and API tiers pass.
5. Frontend build: `npm run build --prefix octofit-tracker/frontend`
   - Catches React, routing, API-client, and TypeScript/Vite integration errors after the presentation tier passes.
