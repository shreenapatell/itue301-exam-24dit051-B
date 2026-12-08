# SwiftParcel: Courier Booking & Tracking (ITUE301 Set A)

**Roll No:** 24DIT051  **Batch:** B
**Stack:** React (Vite) + Express.js + MongoDB (Mongoose), JWT + bcrypt, node-cache, Node.js EventEmitter.

## Run instructions

### MongoDB setup
1. Install MongoDB Community Server (or create a free MongoDB Atlas cluster).
2. Put the connection string in `backend/.env` as `MONGO_URI` (see `backend/.env.example`).
   Local example: `mongodb://127.0.0.1:27017/swiftparcel`
3. Collections (`customers`, `hubs`, `parcels`) are created automatically by Mongoose.

### Backend
```bash
cd backend
cp .env.example .env      # then set MONGO_URI and JWT_SECRET
npm install
npm run seed              # 3 hubs (1 non-operational) + agent@swiftparcel.com / agent123
npm start                 # or: node server.js  ->  http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev               # http://localhost:5173
```

## Folder structure
```
backend/   config, models, middleware, controllers, routes, events, listeners, utils
frontend/  src/components, src/pages, src/context
```

## API endpoints (base: /api/v1)
| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public (role always `customer`) |
| POST | /auth/login | Public (JWT with id and role, expires in 1h) |
| GET | /hubs | Public (cached 60 s, `X-Cache` header) |
| PATCH | /hubs/:id | Agent (toggles `isOperational`, invalidates cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only (403 otherwise) |
| PATCH | /parcels/:id/status | Agent (forward moves only) |

## Task 2: Bundle size (`npm run build`)
| Build | Main JS bundle | Separate AgentPanel chunk |
|---|---|---|
| Before lazy loading (static import) | 172.41 kB (gzip 55.94 kB) | No |
| After lazy loading (`React.lazy`) | 173.26 kB (gzip 56.37 kB) | Yes: `AgentPanel-*.js`, 0.29 kB |

The main bundle is about 0.85 kB larger after lazy loading because the AgentPanel is only a small placeholder and `React.lazy` adds a small loader overhead. The benefit is that the AgentPanel code is now a separate chunk, downloaded only when `/agent` is opened (see the Slow 3G Network screenshot). The saving would be significant once the panel grows into a full page with many components and libraries.

> Re-run both builds on your own machine and replace these numbers if yours differ slightly.

## Task 3: Richardson Maturity Model
**Level 2.** The API models resources as nouns (`/parcels`, `/hubs`, `/auth`) and uses the HTTP verbs (GET, POST, PATCH) correctly, together with meaningful status codes (200, 201, 400, 401, 403, 404, 409, 500).
It does not return hypermedia links (HATEOAS) in its responses, so it does not reach Level 3.

## Task 4: Database error mapping
The global error handler converts raw Mongoose errors into clean JSON:
- `ValidationError` -> 400 `{ success:false, message:"Validation failed", errors:[...] }`
- Duplicate key (code 11000, e.g. email already registered) -> 409 `{ success:false, message:"email already exists" }`
- `CastError` (invalid ObjectId) -> 400 `{ success:false, message:"Invalid _id: abc" }`

## Task 5(b): Cache timing for GET /api/v1/hubs
Measured on localhost with PowerShell `Measure-Command` (3 rounds: PATCH a hub to clear the cache, then GET = MISS, then GET = HIT). The Postman screenshot in the report shows an individual MISS and HIT response with the `X-Cache` header.

| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | 100 |
| 2 | MISS | 33 |
| 3 | MISS | 24 |
| 4 | HIT | 48 |
| 5 | HIT | 31 |
| 6 | HIT | 23 |
| **Average MISS** | | **52.3** |
| **Average HIT** | | **34.0** |

**Interpretation:** On average, HIT responses (34.0 ms) were faster than MISS responses (52.3 ms) because a HIT is served from node-cache memory without querying MongoDB, although the gap is small because MongoDB runs locally and is already fast (the first round was also slower due to warm-up).

## Task 5(c): Event-driven notification
After a parcel is saved, `POST /parcels` emits `parcel-booked` on a shared `ParcelEvents` (extends `EventEmitter`) instance and returns 201 immediately. `listeners/notificationListener.js` simulates a 2-second SMS, logging `[NOTIFY] start` and `[NOTIFY] done`. Errors in the listener are caught and logged, so they never crash the server. The console shows the `[POST] ... [201]` line before `[NOTIFY] done`.

## Task 5(d): Scaling analysis
With 3 instances behind a load balancer, node-cache breaks because each instance has its own private memory: a hub update invalidates only one instance's cache, and the other two keep serving stale hubs until the 60 s TTL expires. I would replace it with a shared cache such as Redis.
The in-process EventEmitter breaks because an event emitted on one instance is heard only by that instance's listeners, and if the instance crashes during the 2-second notification the job is lost. I would replace it with a message queue or broker such as BullMQ (Redis), RabbitMQ or SQS, so any worker can process the job reliably.
Both problems come from keeping state inside the process. Stateless service design keeps instances identical and disposable by moving shared state (cache, jobs) to external services, so any instance can serve any request; JWT auth already follows this principle.