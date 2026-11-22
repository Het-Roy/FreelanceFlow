# Application Architecture — FreelanceFlow

This document details the architectural layout, component layers, data pipeline, and boundaries across the **FreelanceFlow** full-stack Next.js application.

---

## 1. Directory Structure & Layer Responsibilities

```
src/
├── app/                  # Next.js App Router (Routes, Layouts, Server-Rendered Pages, API Route Handlers)
│   ├── layout.tsx        # Root HTML Shell & Workspace Nav
│   ├── page.tsx          # Real-time Freelance Dashboard (Server Component)
│   ├── globals.css       # Monochromatic theme tokens & minimal layout rules
│   ├── clients/          # Client listing & dynamic [clientId] details
│   ├── projects/         # Project management & dynamic [projectId] details
│   ├── tasks/            # Kanban and list task tracker
│   ├── deliverables/     # Client proofing, file uploads, and approval logs
│   ├── payments/         # Payment recording and cashflow ledger
│   ├── reports/          # Monthly revenue trends & status distribution analytics
│   └── api/              # RESTful API route endpoints (GET, POST, PATCH, DELETE)
│
├── components/           # Shared reusable presentation components
│   ├── layout/           # SiteHeader, WorkspaceNavigation
│   ├── ui/               # Button, Badge, Modal, Card
│   └── common/           # StatCard, EmptyState, ConfirmDialog, DbStatusBanner
│
├── features/             # Modular, Domain-Driven Feature Slices
│   ├── clients/          # Types, Zod validation, Service logic, Server Actions, Client UI
│   ├── projects/         # Types, Zod validation, Service logic, Server Actions, Project UI
│   ├── tasks/            # Types, Zod validation, Service logic, Server Actions, Kanban UI
│   ├── deliverables/     # Types, Zod validation, Service logic, Server Actions, Upload UI
│   ├── payments/         # Types, Zod validation, Service logic, Server Actions, Ledger UI
│   └── reports/          # Types, Aggregation Service, Recharts components
│
├── lib/                  # Infrastructure & Pure Utility Functions
│   ├── db/               # Connection pooling with Mongoose hot-reload cache
│   └── utils/            # Precision minor-unit money arithmetic, date/byte formatters
│
├── models/               # Mongoose schemas (Client, Project, Task, Deliverable, Payment)
└── types/                # Global shared DTOs and ApiResponse interfaces
```

---

## 2. Unification of Server Actions and REST API Route Handlers

A frequent antipattern in Next.js development is duplicating validation and database business logic between Server Actions (for React form submissions) and Route Handlers (for external REST integrations).

In FreelanceFlow, both Server Actions and Route Handlers delegate 100% of their logic to a shared **Service Layer**:

```
                       ┌─────────────────────────┐
                       │  Client UI (Forms/Btns) │
                       └────────────┬────────────┘
                                    │ Server Action
                                    ▼
┌─────────────────────────┐   ┌──────────────────────────┐
│ External REST API Users │──▶│ Service Class (e.g.      │
│ (/api/projects, etc.)   │   │ ProjectService.create()) │
└─────────────────────────┘   └─────────────┬────────────┘
         Route Handler                      │
                                            ▼
                              ┌──────────────────────────┐
                              │ Zod Validation Schema    │
                              └─────────────┬────────────┘
                                            │
                                            ▼
                              ┌──────────────────────────┐
                              │ Mongoose ODM & MongoDB   │
                              └──────────────────────────┘
```

### Benefits:
1. **DRY**: Bug fixes and calculation adjustments apply instantly to both the web UI and REST API.
2. **Consistent Validation**: Zod schemas enforce field types, lengths, and constraints universally.
3. **Auditability**: Mongoose timestamps and archival logic are preserved regardless of invocation path.

---

## 3. Server Components vs. Client Components

FreelanceFlow enforces strict server/client boundary discipline:

- **Server Components (`app/**/page.tsx`)**:
  - Perform direct asynchronous data fetching from the Service layer.
  - Zero client JavaScript bundle impact for database driver dependencies.
  - Stream render HTML to the client for immediate First Contentful Paint.
- **Client Components (`"use client"`)**:
  - Restricted strictly to user interaction: modal open/close states, input changes, dropdown filters, view toggling (Kanban vs Table), and Recharts tooltips.
  - Placed low in the component tree to minimize client-side hydration cost.
