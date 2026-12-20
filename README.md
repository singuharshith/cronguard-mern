# CronGuard — Scheduled Job Monitor

## 1. Project Name & Description

CronGuard is a lightweight MERN stack application for monitoring cron jobs and scheduled tasks. Register a job, configure its expected heartbeat interval and grace period, then have the task send a real HTTP heartbeat to its unique endpoint. The API computes job health and retains a recent execution timeline.

## 2. Features & Functionality

- Register jobs with a service name, schedule label, expected interval, and grace period.
- Send success or failure heartbeats to `POST /api/jobs/:id/ping`.
- Automatically calculate `healthy`, `late`, `failing`, or `pending` health on every jobs response.
- Search and filter monitored jobs, with summary counts.
- View the latest 20 execution log entries for a job.
- Delete a job and its associated logs.
- Responsive dark dashboard with manual heartbeat and simulated-failure actions.

## 3. Technologies Used

- **Frontend:** React 18, Vite, vanilla CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Other:** `cors`, `dotenv`, `nodemon`

## 4. Application Architecture

```text
cronguard-mern/
├── server/
│   ├── config/db.js
│   ├── models/Job.js
│   ├── models/PingLog.js
│   ├── controllers/jobController.js
│   ├── routes/jobRoutes.js
│   ├── middleware/errorHandler.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── api/jobs.js
│       ├── components/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── .gitignore
└── README.md
```

### API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API availability; returns `{ "status": "ok" }`. |
| `GET` | `/api/jobs` | List jobs and overall stats; accepts optional `health` and `search` query parameters. |
| `POST` | `/api/jobs` | Register a scheduled job. |
| `POST` | `/api/jobs/:id/ping` | Record a `success` or `failure` heartbeat. |
| `GET` | `/api/jobs/:id/logs` | Read the 20 most recent heartbeat logs. |
| `DELETE` | `/api/jobs/:id` | Delete a job and all its logs. |

Create a job with:

```json
{
  "name": "Nightly backup",
  "service": "storage-api",
  "scheduleLabel": "Every 15 min",
  "intervalMinutes": 15,
  "graceMinutes": 2
}
```

Send a heartbeat with:

```json
{
  "status": "success",
  "durationMs": 142,
  "message": "Backup completed"
}
```

The API response for `GET /api/jobs` is `{ "jobs": [...], "stats": { "total": 0, "healthy": 0, "late": 0, "failing": 0, "pending": 0 } }`. Stats describe all registered jobs, even when the returned jobs are filtered.

## 5. Setup & Installation Instructions

Requirements: Node.js 20.19+ with npm, and MongoDB running locally or a reachable MongoDB connection string.

1. Copy `server/.env.example` to `server/.env`.
2. Update `MONGO_URI` if your MongoDB server is not at the default local URL.
3. Install backend and frontend dependencies:

   ```sh
   cd cronguard-mern/server
   npm install
   cd ../client
   npm install
   ```

4. If the frontend is hosted on another origin, set `CLIENT_URL` in `server/.env` to that exact origin. Optionally add `client/.env` with `VITE_API_URL=http://localhost:5000/api` to point the UI at a non-default API URL.

## 6. Instructions to Run the Application

Start MongoDB using your installation's service or command, for example:

```sh
mongod --dbpath <path-to-your-mongodb-data>
```

In separate terminals, from the `cronguard-mern` directory:

```sh
# Terminal 1 — backend
cd server
npm run dev
```

```sh
# Terminal 2 — frontend
cd client
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The API is available at `http://localhost:5000/api`, and its health check is `http://localhost:5000/api/health`.

To create a production frontend bundle, run `npm run build` in `client`. Start the API with `npm start` in `server`.

## 7. Screenshots / Demo

Add your screenshots to the repository's `docs/` directory and replace these placeholders:

![CronGuard dashboard](./docs/cronguard-dashboard.png)

![CronGuard execution logs](./docs/cronguard-logs.png)

Demo video: `[Add a link to your demo here](#)`

## 8. AI Development Experience (Code0)

Use this section to describe how Code0 supported the design, implementation, and verification of CronGuard. Replace the prompts below with your actual experience; don't claim work or verification that you did not perform.

## 9. Specific Code0 Development Tasks

For each task, record the assistance received, what you independently verified, and the outcome.

### Task 1 — API and database model implementation

- **How Code0 helped:** [Describe the assistance.]
- **What I independently verified:** [Describe the checks you ran.]
- **Outcome:** [Describe the result.]

### Task 2 — Heartbeat validation and health calculation

- **How Code0 helped:** [Describe the assistance.]
- **What I independently verified:** [Describe the checks you ran.]
- **Outcome:** [Describe the result.]

### Task 3 — Dashboard and job monitoring interactions

- **How Code0 helped:** [Describe the assistance.]
- **What I independently verified:** [Describe the checks you ran.]
- **Outcome:** [Describe the result.]

### Task 4 — Error handling and setup documentation

- **How Code0 helped:** [Describe the assistance.]
- **What I independently verified:** [Describe the checks you ran.]
- **Outcome:** [Describe the result.]

## Known Limitations & Future Improvements

- There is no authentication or authorization. Anyone who can reach the API can view, create, ping, or delete monitored jobs. Do not expose this service publicly without adding access controls.
- The API currently allows a single configured frontend origin; production deployments should use explicit environment-specific CORS configuration and HTTPS.
- Future improvements could include per-job heartbeat secrets, alert delivery (email/chat/webhooks), pagination, audit history retention, and automated API/integration tests.

