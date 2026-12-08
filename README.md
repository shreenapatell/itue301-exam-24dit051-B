# SwiftParcel: Courier Booking & Tracking (ITUE301 Set A)

Roll No: ______  Batch: ______

React (Vite) + Express.js + MongoDB (Mongoose). JWT + bcrypt, node-cache, Node.js EventEmitter.

## Run instructions

### MongoDB setup
1. Install MongoDB locally (or create a free MongoDB Atlas cluster).
2. Put the connection string in `backend/.env` as `MONGO_URI` (see `.env.example`).

### Backend
```bash
cd backend
cp .env.example .env      # then edit JWT_SECRET / MONGO_URI
npm install
npm run seed              # 3 hubs (1 non-operational) + agent@swiftparcel.com / agent123
npm start                 # or: node server.js   -> http://localhost:5000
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

## API endpoints (/api/v1)
| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /hubs | Public (cached 60 s, X-Cache header) |
| PATCH | /hubs/:id | Agent (invalidates cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only |
| PATCH | /parcels/:id/status | Agent |

## Task 2: Bundle size (fill in with YOUR measurements)
| Build | Main JS bundle (kB) | Separate AgentPanel chunk |
|---|---|---|
| Before lazy loading (static import) | ___ kB | No |
| After lazy loading (React.lazy) | ___ kB | Yes (___ kB) |

## Task 3: Richardson Maturity Model
Level 2. <!-- write your own 2-line justification, e.g. resources as nouns (/parcels, /hubs) + correct HTTP verbs and status codes (201, 400, 401, 403, 404, 409); no HATEOAS links, so not Level 3. -->

## Task 5(b): Cache timing for GET /api/v1/hubs (fill in from Postman)
| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| 4 | HIT | ___ |
| 5 | HIT | ___ |
| 6 | HIT | ___ |
| **Avg MISS** | | ___ |
| **Avg HIT** | | ___ |

Interpretation: ______ (one sentence)

## Task 5(d): Scaling analysis
<!-- Write 3-5 lines in your OWN words. Points to cover:
- node-cache lives in each instance's memory: 3 instances = 3 separate caches, so one instance invalidates but the other two keep serving stale hubs for up to 60 s. Replace with a shared cache such as Redis.
- EventEmitter is in-process: an event emitted on instance A is only heard by A's listeners; if A crashes mid-notification the job is lost, and work is not shared. Replace with a message queue/broker (Redis + BullMQ, RabbitMQ, Kafka, SQS).
- Stateless design: instances should keep no state in memory; push state (cache, jobs, sessions) to external shared services so any instance can serve any request. JWT is already stateless, which is why auth scales. -->
