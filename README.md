# Uptime Monitor – MERN Stack Website & API Monitor

**Uptime Monitor** is a full-stack website and API uptime monitoring application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It allows users to register endpoints, configure periodic background health checks, trigger manual checks on demand, and inspect 24-hour uptime metrics and check history logs.

> **Practical Problem Solved:** Developers and small teams often lack lightweight, self-hosted visibility into whether their deployed APIs and websites are reachable and responding quickly. Uptime Monitor provides real-time status tracking, response-time averages, and historical logs in a single clean dashboard.

## Features & Functionality

* **Monitor Management (CRUD):** Create, view, edit, pause/resume, and delete HTTP/HTTPS monitors with custom check intervals (in minutes).
* **Dashboard Overview:** Displays all configured monitors alongside an active monitor counter (optimized with `useMemo` to avoid redundant `.filter()` calculations on unrelated UI updates).
* **Monitor Detail & 24h Stats:** Shows 24-hour uptime percentage, average response time (`ms`), and total checks performed using parallel API calls (`Promise.all`).
* **Post-Creation Background Polling:** When a user creates a monitor and lands on the detail page, a bounded `setTimeout` polling loop (max 6 attempts) automatically checks for the initial background check result, guarded with `cancelled` flags and `clearTimeout` cleanup to prevent stale state updates.
* **On-Demand Manual Checks:** Users can click **Run Check Now** to trigger an immediate endpoint check and view the latest status (`UP`/`DOWN`) and response latency.
* **Check History Logs:** Dedicated route (`/monitors/:id/checks`) to inspect individual historical check records.
* **Validation & Error Handling:** Graceful handling of missing monitors (`404`), network errors, loading states, and nullish stat values using optional chaining (`?.`) and nullish coalescing (`?? 0`).

## Technologies Used

### Frontend
* **React.js** (Hooks: `useState`, `useEffect`, `useMemo`)
* **React Router DOM** (`useParams`, `useNavigate`, `useLocation`, `Link`)
* **Tailwind CSS** (custom glassmorphism UI utilities)
* **Axios / Fetch API** (modular API service layer in `src/api/monitors.js`)

### Backend
* **Node.js**
* **Express.js** (REST API routing, middleware, error handling)
* **MongoDB & Mongoose** (persistent storage for monitors and check logs)

### Tooling
* **Code0 VS Code Extension** (AI-assisted debugging & code review)
* **Git & GitHub** (version control)

## Application Architecture

```text
uptime-monitor/
├── client/                           # React.js Frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── monitors.js           # API helpers (getMonitor, getStats, checkNow, toggleMonitor, deleteMonitor)
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx     # Monitor list, search & active count (useMemo)
│   │   │   ├── MonitorDetailPage.jsx # Detail view, Promise.all fetch & polling loop
│   │   │   └── ...                   # Create, Edit, and Check History pages
│   │   └── App.jsx                   # Client-side routes
│   └── package.json
└── server/                           # Node.js + Express Backend
    ├── models/                       # Mongoose schemas (Monitor, CheckLog)
    ├── routes/                       # REST API routes (/api/monitors, /stats, /check)
    ├── services/                     # Background scheduler / HTTP checker
    ├── server.js                     # Express app entry point & MongoDB connection
    └── package.json
```

### Core Data Flow
1. User interacts with the React frontend (e.g., `/monitors/:id`).
2. `MonitorDetailPage` fires `getMonitor(id)` and `getStats(id)` concurrently via `Promise.all`.
3. If the monitor was just created (`location.state?.justCreated`) and `total_checks === 0`, a bounded `setTimeout` polling loop retries `getStats(id)` every `1.5s` (initial delay `1.2s`, up to 6 attempts).
4. On route change or unmount, the `useEffect` cleanup function sets `cancelled = true` and runs `clearTimeout(retryTimer)` to avoid memory leaks and stale state updates.

## Setup & Installation Instructions

### Prerequisites
* **Node.js** (v18+ recommended)
* **npm** (or yarn)
* **MongoDB** (local instance or MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/valkyrie-collab/Uptime_Monitor.git
cd Uptime_Monitor
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/<your-mongodb-database>
```

### 3. Frontend Setup
```bash
cd ../client
npm install
```

## Instructions to Run the Application

1. **Start the Backend Server** (from `server/`):
   ```bash
   npm run dev   # or: node server.js
   ```
2. **Start the Frontend Dev Server** (from `client/`):
   ```bash
   npm run dev
   ```
3. Open your browser at `http://localhost:5173` (or the port printed in your terminal).

## Screenshots / Demonstration

* **Dashboard View:** ![Dashboard Screenshot](./docs/dashboard.png)
* **Monitor Detail & 24h Stats:** ![Monitor Detail Screenshot](./docs/monitor-detail.png)
* **Manual Check & History Logs:** ![Check History Screenshot](./docs/check-history.png)
* **Live Demo / Walkthrough Video:** ![Uptime Monitor Walkthrough Demo](./docs/demo.gif)

## AI Development Experience (Code0 VS Code Extension)

I primarily used the [**Code0 VS Code Extension**](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (in `asks first` / `Code-Zero` agent mode) for **straightforward debugging and quick sanity checks**—inspecting HTTP status errors, tracing request paths, and asking whether small filter helpers could be reused—rather than letting it take over full feature architecture. Every suggestion was checked manually against the codebase and runtime behavior.

### Specific Development Activities Using Code0

1. **Investigating `500 Internal Server Error` on Monitor Endpoints**
   * **How Code0 helped:** Inspected `server/` files (including `monitor_controller.js` and search patterns for 404/controller handlers) and checked git status after seeing `500 (Internal Server Error)` responses on `/api/monitors/<id>`.
   * **What I independently verified:** Reviewed the backend handler and re-tested monitor detail requests in the browser/DevTools to confirm the error was resolved.
   * **Final outcome:** Narrowed down the server-side failure faster than manual grepping across routes and controllers.

2. **Debugging Uncaught `404 (Not Found)` Axios Errors on `/checks` Requests**
   * **How Code0 helped:** Surface-checked `monitors.js` call sites when `GET /api/monitors/<id>/checks?limit=50` logged `404 (Not Found)` and `AxiosError` promise rejections.
   * **What I independently verified:** Confirmed route alignment and error handling in the client API layer and network tab before moving on.
   * **Final outcome:** Caught mismatched/missing checks-endpoint handling early during integration testing.

3. **Quick Code Question on Active & Filtered Monitor Helpers**
   * **How Code0 helped:** Reviewed a short snippet showing `monitors.filter(m => m.is_active).length` and case-insensitive `query` filtering on `name`/`url`, and answered whether the logic could be extracted into a shared utility without duplicating storage.
   * **What I independently verified:** Checked how `monitors` state flows in the component so helper extraction wouldn't introduce extra copies or stale references.
   * **Final outcome:** Kept filtering logic clear and avoided unnecessary refactoring churn.

4. **Node Server & Repo Status Sanity Checks**
   * **How Code0 helped:** Used session history and quick repo checks (`git status --short`, `git diff`) to keep track of edits while fixing server issues.
   * **What I independently verified:** Re-ran the app locally and confirmed only intended files changed.
   * **Final outcome:** Clean, traceable debugging sessions with minimal scope creep.

## Testing & Known Limitations

### Major Workflows Tested
* Creating a new monitor and verifying automatic post-creation stat polling.
* Triggering **Run Check Now** and verifying `lastCheck` banner + updated 24h stats.
* Pausing/resuming a monitor and confirming persistence after page refresh.
* Navigating away mid-poll and verifying no orphaned timers or console warnings.
* Deleting a monitor and verifying redirect to the dashboard.

### Known Limitations
* **Transient poll errors:** The `poll` callback inside `MonitorDetailPage.jsx` currently lacks its own `try/catch` block; if `getStats(id)` throws mid-poll, `syncingStats` may remain `true` until navigation or refresh.
* **Sticky history state:** React Router's `location.state.justCreated` persists on browser back/forward navigation, though the `(s?.total_checks ?? 0) === 0` guard prevents unnecessary re-polling once checks exist.
* **Direct reload after creation:** A hard refresh clears `location.state`, so polling will not resume automatically after F5.

## Author
* **Rajarshi Biswas**
* Submitted for the **Frigga Cloud – Software Developer Intern Technical Assessment**
