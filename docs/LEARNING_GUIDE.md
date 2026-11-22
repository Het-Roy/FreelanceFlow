# Next.js Learning Guide — Practical Syllabus Mapping

This guide provides a practical mapping between the **11 core Next.js syllabus topics** and the concrete implementations within the **FreelanceFlow** repository. Use this document as your roadmap to mastering Next.js App Router patterns.

---

## TOPIC 1 — Introduction to Next.js & App Router

Next.js is a full-stack React framework providing hybrid server-side rendering, client hydration, and server execution.

### In FreelanceFlow:
- FreelanceFlow runs entirely on the modern **App Router** (`src/app/`).
- Routing is defined by file-system conventions (`page.tsx`, `layout.tsx`, `route.ts`).
- Server components are the default; no manual webpack or server configuration is needed.

---

## TOPIC 2 — Project Setup and Structure

A clean, predictable project structure isolates domain logic from framework routing.

### In FreelanceFlow:
- **`src/app/`**: Route definitions, layouts, and API Route Handlers only.
- **`src/features/`**: Feature-oriented encapsulation. Each domain (`clients`, `projects`, `tasks`, etc.) owns its:
  - `actions.ts`: Server Actions for mutations.
  - `service.ts`: Core business logic and database queries.
  - `validation.ts`: Zod schemas.
  - `types.ts`: TypeScript interfaces.
  - `components/`: UI components specific to that domain.
- **`src/models/`**: Centralized Mongoose schemas.
- **`src/lib/`**: Generic utilities, precision financial math, database connection caching.

---

## TOPIC 3 — Routing and Navigation

App Router leverages folder nesting to declare routes and dynamic segments.

### In FreelanceFlow:
- **Static Routes**:
  - `src/app/page.tsx` (`/`)
  - `src/app/clients/page.tsx` (`/clients`)
  - `src/app/projects/page.tsx` (`/projects`)
  - `src/app/tasks/page.tsx` (`/tasks`)
  - `src/app/deliverables/page.tsx` (`/deliverables`)
  - `src/app/payments/page.tsx` (`/payments`)
  - `src/app/reports/page.tsx` (`/reports`)
- **Dynamic Routes**:
  - `src/app/clients/[clientId]/page.tsx` (`/clients/:clientId`)
  - `src/app/projects/[projectId]/page.tsx` (`/projects/:projectId`)
  - In Next.js 15+, dynamic route parameters are asynchronous Promises:
    ```tsx
    export default async function ClientDetailPage({
      params,
    }: {
      params: Promise<{ clientId: string }>;
    }) {
      const { clientId } = await params;
      // ...
    }
    ```
- **Query Parameters**:
  - `src/app/projects/page.tsx` inspects `searchParams` to pre-filter by `clientId`.
- **Navigation**:
  - Static links: `<Link href="/clients">Clients</Link>`.
  - Active route highlighting: `src/components/layout/workspace-navigation.tsx` uses `usePathname()`.
  - Programmatic navigation: `useRouter().push(...)` and `useRouter().refresh()`.
- **Not Found Handling**:
  - `src/app/not-found.tsx` renders custom 404 UI when `notFound()` is triggered in a dynamic route.

---

## TOPIC 4 — Layouts and Component Hierarchies

Layouts preserve UI state, avoid unnecessary re-renders across navigation, and nest naturally.

### In FreelanceFlow:
- **Root Layout (`src/app/layout.tsx`)**:
  - Defines `<html>`, `<body>`, `<SiteHeader />`, `<WorkspaceNavigation />`, and persistent footer.
  - Uses `children` to inject the active page component.
  - Mounts `<DbStatusBanner />` to expose database connectivity status and one-click demo data seeding.

---

## TOPIC 5 — Server Components vs. Client Components

Understanding the boundary between server execution and client hydration is fundamental in Next.js.

### In FreelanceFlow:
- **Server Components (Default)**:
  - `src/app/page.tsx`, `src/app/clients/page.tsx`, `src/app/projects/page.tsx`, etc.
  - Zero client JavaScript bundle impact for `mongoose` or heavy aggregation logic.
  - Fetch directly from `ClientService.listClients()` or `ReportsService.getReportsData()`.
- **Client Components (`"use client"`)**:
  - Modal dialogues: `src/features/clients/components/client-form-modal.tsx`
  - Interactive boards: `src/features/tasks/components/kanban-board.tsx`
  - Recharts graphics: `src/features/reports/components/revenue-chart.tsx`
  - Search & filter bars: `src/features/projects/components/project-list-view.tsx`
- **Component Composition**:
  - Async Server Component pages fetch raw data on the server and pass plain serializable DTOs as props into Client Components (`<ClientListView initialClients={clients} />`).

---

## TOPIC 6 — Data Fetching and UI States

Data fetching in App Router happens server-side, eliminating `useEffect` fetch waterfalls.

### In FreelanceFlow:
- **Server-Side Data Fetching**:
  - Direct async call:
    ```tsx
    export default async function ClientsPage() {
      const clients = await ClientService.listClients({ includeArchived: true });
      return <ClientListView initialClients={clients} />;
    }
    ```
- **Empty States**:
  - Handled via `src/components/common/empty-state.tsx` whenever a search or filter yields zero results.
- **Error States**:
  - Guarded via `try/catch` with fallbacks and custom `notFound()` handlers in dynamic pages.

---

## TOPIC 7 — Rendering Strategies (SSR, CSR, Static)

Next.js supports static generation, dynamic server-side rendering, and client-side rendering.

### In FreelanceFlow:
- **Dynamic Server-Side Rendering (SSR)**:
  - Pages specify `export const dynamic = "force-dynamic"` to guarantee fresh data on every request in business management views.
- **Client-Side Rendering (CSR)**:
  - Client-side interactivity (such as instant client-side search filtering in `ClientListView` and Kanban drag/click transitions) executes directly in the browser without server roundtrips.

---

## TOPIC 8 — Caching and Data Revalidation

Mutations must invalidate cached server pages so the user sees updated state immediately.

### In FreelanceFlow:
- **`revalidatePath` after Mutations**:
  - Look at `src/features/projects/actions.ts`:
    ```ts
    export async function createProjectAction(data: ProjectInput) {
      const project = await ProjectService.createProject(data);
      revalidatePath("/projects");
      revalidatePath(`/clients/${data.clientId}`);
      revalidatePath("/");
      revalidatePath("/reports");
      return { success: true, data: project };
    }
    ```
  - When a project is created, the `/projects` page, the associated client's detail page, the root dashboard, and business reports are automatically revalidated!

---

## TOPIC 9 — Forms and Validation with Zod

Forms require two-tier validation: responsive client feedback and strictly enforced server validation.

### In FreelanceFlow:
- **Schemas**:
  - See `src/features/clients/validation.ts` and `src/features/projects/validation.ts`.
- **Server Enforcement**:
  - Server Actions and API Route Handlers call `schema.parse(data)`. If invalid, `ZodError` returns formatted field-level errors (`error.flatten().fieldErrors`).
- **Interactive UI Forms**:
  - Forms display real-time submission states (`isSubmitting`), disable buttons during flight, and show field-specific error messages.

---

## TOPIC 10 — Next.js Server Actions

Server Actions provide direct RPC-like function calls from React components to the server without manually writing boilerplate `fetch` wrappers.

### In FreelanceFlow:
- Check `src/features/tasks/actions.ts`:
  - Decorated with `"use server"`.
  - Direct async execution on the Node.js server.
  - Automatically triggers cache revalidation.
  - Returns structured results: `{ success: true, data: ... }` or `{ success: false, error: ... }`.

---

## TOPIC 11 — Backend & API Route Handlers (`route.ts`)

Next.js Route Handlers allow building full REST APIs directly in `src/app/api/`.

### In FreelanceFlow:
- Check `src/app/api/clients/route.ts` and `src/app/api/clients/[clientId]/route.ts`:
  - Implements `GET`, `POST`, `PATCH`, and `DELETE` HTTP methods.
  - Parses query parameters via `new URL(request.url).searchParams`.
  - Reuses the exact same `ClientService` as the Server Actions, ensuring clean architectural DRY compliance.
