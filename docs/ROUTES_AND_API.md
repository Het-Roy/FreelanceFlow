# REST API Reference & Routes — FreelanceFlow

FreelanceFlow exposes a clean REST API under `/api/*` for integration, automation, and headless data consumption.

All endpoints return a standardized JSON envelope:
```json
{
  "success": true,
  "data": { ... }
}
```
Or on error:
```json
{
  "success": false,
  "error": "Descriptive error message",
  "details": { "fieldName": ["Validation error message"] }
}
```

---

## 1. Client Endpoints

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/clients` | `search`, `includeArchived` | List clients with project counts and revenue summary |
| `POST` | `/api/clients` | — | Create client with Zod validation |
| `GET` | `/api/clients/:id` | — | Get single client by ObjectId |
| `PATCH` | `/api/clients/:id` | — | Update client details |
| `DELETE`| `/api/clients/:id` | `mode=archive` or `mode=delete` | Safely archive or delete client |

### Example POST `/api/clients` Payload:
```json
{
  "name": "Jane Cooper",
  "email": "jane@cooperstudio.com",
  "phone": "+1 555-0192",
  "company": "Cooper Creative Studio",
  "address": "San Francisco, CA",
  "notes": "Prefers bi-weekly milestone reviews"
}
```

---

## 2. Project Endpoints

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/projects` | `clientId`, `status`, `priority`, `search`, `sortBy`, `sortOrder` | List projects with calculated progress and balance |
| `POST` | `/api/projects` | — | Create project linked to client |
| `GET` | `/api/projects/:id` | — | Get project with client details |
| `PATCH` | `/api/projects/:id` | — | Update project details, timeline, or status |
| `DELETE`| `/api/projects/:id` | `mode=archive` or `mode=delete` | Safely archive or delete project |

### Example POST `/api/projects` Payload:
```json
{
  "title": "E-Commerce Checkout Redesign",
  "description": "Streamlining conversion funnel and payment gateways",
  "clientId": "507f1f77bcf86cd799439011",
  "budget": 200000,
  "startDate": "2026-12-01",
  "deadline": "2027-01-15",
  "priority": "High",
  "status": "In Progress"
}
```

---

## 3. Tasks & Milestones Endpoints

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/tasks` | `projectId`, `status`, `priority`, `isMilestone`, `search` | List tasks with derived `isOverdue` status |
| `POST` | `/api/tasks` | — | Create task or milestone |
| `GET` | `/api/tasks/:id` | — | Get task details |
| `PATCH` | `/api/tasks/:id` | — | Update task status, title, deadline |
| `DELETE`| `/api/tasks/:id` | — | Permanently delete task |

---

## 4. Deliverables Endpoints

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/deliverables` | `projectId`, `status`, `search` | List deliverables with revision history |
| `POST` | `/api/deliverables` | — | Create deliverable with URL or file attachment |
| `GET` | `/api/deliverables/:id` | — | Get deliverable details |
| `PATCH` | `/api/deliverables/:id` | — | Update status with revision notes |
| `DELETE`| `/api/deliverables/:id` | — | Delete deliverable |

---

## 5. Payments Endpoints

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/api/payments` | `projectId`, `status`, `method`, `startDate`, `endDate` | List payment ledger records |
| `POST` | `/api/payments` | — | Record advance or milestone payment |
| `GET` | `/api/payments/:id` | — | Get payment record details |
| `PATCH` | `/api/payments/:id` | — | Update payment record |
| `DELETE`| `/api/payments/:id` | — | Delete payment record |

---

## 6. Reports & Utilities Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/reports` | Aggregates all KPI stats, revenue trends, status distribution, and 30-day forecast |
| `POST` | `/api/seed` | Clears and seeds database with realistic sample clients, projects, tasks, and payments |
| `POST` | `/api/upload` | Validates file size (max 10MB) and allowed MIME types, returning asset URL |
