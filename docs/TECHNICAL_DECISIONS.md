# Technical Decisions & Rationale — FreelanceFlow

This document captures the engineering decisions and trade-offs made during the creation of **FreelanceFlow**.

---

## 1. Monochromatic Black-and-White Design System
- **Decision**: Avoid all colorful UI kits, gradients, and decorative animations.
- **Rationale**: The primary objective is mastering Next.js architecture, data flow, state management, and full-stack integration without visual distractions. A monochromatic palette (`#ffffff`, `#111111`, `#737373`, `#e5e5e5`) provides high contrast, accessibility, and an elegant enterprise software feel.

## 2. Integer Minor-Unit Financial Arithmetic
- **Decision**: Represent monetary sums internally as integer minor units (scaled by 100).
- **Rationale**: Standard IEEE 754 floating-point operations introduce subtle rounding errors (e.g. `100.10 + 200.20 === 300.30000000000007`). Scaling by 100 prevents accumulated calculation errors in financial ledgers and project budgets.

## 3. Shared Service Layer Pattern
- **Decision**: Encapsulate all database operations and business rules inside `features/<feature>/service.ts` classes, shared between Server Actions and API Route Handlers.
- **Rationale**: In many Next.js projects, developers duplicate validation and query logic across Route Handlers and Server Actions. Sharing a unified service layer guarantees identical behavior, eliminates duplicate code, and simplifies automated unit testing.

## 4. Soft-Archival Deletion Safeguards
- **Decision**: If a client has associated projects, attempting to delete them safely archives the client (`isArchived: true`) rather than performing a destructive SQL/NoSQL cascade.
- **Rationale**: Freelancers require historical audit trails for taxes, client agreements, and financial reporting. Accidental deletion of a client must never wipe out historical payments or project records.

## 5. Dual File Storage: URL & Base64 Data URL Fallback
- **Decision**: Support both direct link/URL attachments and file uploads with a local data-URL fallback.
- **Rationale**: While Vercel Blob or S3 is ideal in production, developers learning Next.js locally should not be blocked by paid cloud storage credentials. The upload endpoint validates file sizes (max 10MB) and MIME types, allowing the application to work out-of-the-box in any development environment.
