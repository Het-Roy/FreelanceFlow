# AGENTS.md — AI & Contributor Working Guidelines

This document provides conventions and guidelines for automated agents (e.g. Antigravity, Claude, Copilot) and human developers maintaining **FreelanceFlow**.

---

## 1. Architecture Rules

1. **Feature-Oriented Structure**:
   - `src/features/<feature>/`: Contains `service.ts`, `actions.ts`, `validation.ts`, `types.ts`, and `components/`.
   - Never import Server Actions into API route handlers; both must consume the shared `Service` class located in `service.ts`.
2. **Server Components by Default**:
   - Every page in `src/app/` should remain an async Server Component unless browser APIs or interactive local state (`useState`, `useEffect`) are explicitly required.
   - Interactive components in `src/features/<feature>/components/` or `src/components/ui/` should specify `"use client"`.
3. **Database & Data Access**:
   - Centralize all MongoDB connections through `connectDB()` in `src/lib/db/connection.ts`.
   - Always export Mongoose models from `src/models/index.ts`.
   - Never write raw queries directly in route components; encapsulate queries inside service methods.
4. **Validation**:
   - Validate all mutation inputs using Zod schemas (`src/features/<feature>/validation.ts`).
   - Parse or safeParse inputs in both Server Actions and Route Handlers.
5. **Monochromatic Design System**:
   - FreelanceFlow enforces a strict black-and-white minimal interface (`#ffffff`, `#111111`, `#737373`, `#e5e5e5`).
   - Do NOT add decorative color gradients, colorful buttons, neon accents, or glassmorphic shadows.

---

## 2. Common Workflows

### Adding a New Field to an Existing Entity
1. Update schema definition in `src/models/<Entity>.ts`.
2. Update TypeScript interfaces in `src/models/<Entity>.ts` and `src/features/<feature>/types.ts`.
3. Update Zod validation in `src/features/<feature>/validation.ts`.
4. Update service mapping in `src/features/<feature>/service.ts`.
5. Update client form modal in `src/features/<feature>/components/<entity>-form-modal.tsx`.
6. Run `npm test` to ensure tests and type checking pass.

### Running Quality Checks
- Test suite: `npm test`
- Type check: `npx tsc --noEmit`
- Linter: `npm run lint`
- Build verification: `npm run build`
