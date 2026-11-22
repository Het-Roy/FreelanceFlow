# Database Schema & Data Models — FreelanceFlow

FreelanceFlow uses MongoDB with Mongoose ODM to model relational freelance workflows.

---

## 1. Entity-Relationship Overview

```
 ┌───────────────┐
 │    Client     │
 └───┬───────────┘
     │ 1
     │ has many
     │ N
 ┌───▼───────────┐
 │    Project    │
 └───┬─────┬───┬─┘
     │     │   │
     │ 1   │ 1 │ 1
     │     │   │ has many
     │ N   │ N │ N
     ▼     │   ▼
┌────────┐ │ ┌──────────┐
│  Task  │ │ │ Payment  │
└────────┘ │ └──────────┘
           ▼
     ┌───────────┐
     │Deliverable│
     └───────────┘
```

---

## 2. Schema Specifications

### `Client` Model (`src/models/Client.ts`)
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique client identifier |
| `name` | String | Yes | Client full name (max 120 chars) |
| `email` | String | Yes | Normalized lowercase email address (indexed) |
| `phone` | String | No | Contact phone number |
| `company` | String | No | Company or organization name (indexed) |
| `address` | String | No | Billing address |
| `notes` | String | No | Internal relationship notes |
| `isArchived`| Boolean| Default `false` | Soft-deletion flag protecting billing history |
| `createdAt`| Date | Auto | Creation timestamp |
| `updatedAt`| Date | Auto | Modification timestamp |

### `Project` Model (`src/models/Project.ts`)
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Unique project identifier |
| `title` | String | Yes | Project title (max 200 chars) |
| `description`| String | No | Scope and specifications |
| `clientId` | ObjectId (Ref) | Yes | Foreign key to `Client` |
| `budget` | Number | Yes | Total agreed project budget (non-negative) |
| `startDate`| Date | No | Scheduled kickoff date |
| `deadline` | Date | No | Target completion deadline (indexed) |
| `priority` | String (Enum) | Yes | `'Low'` \| `'Medium'` \| `'High'` |
| `status` | String (Enum) | Yes | `'Planning'` \| `'In Progress'` \| `'On Hold'` \| `'Completed'` \| `'Cancelled'` |
| `isArchived`| Boolean | Default `false`| Project archival flag |
| `createdAt`| Date | Auto | Creation timestamp |
| `updatedAt`| Date | Auto | Modification timestamp |

### `Task` Model (`src/models/Task.ts`)
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Task identifier |
| `title` | String | Yes | Actionable title (max 200 chars) |
| `description`| String | No | Acceptance criteria |
| `projectId`| ObjectId (Ref) | Yes | Foreign key to `Project` |
| `isMilestone`| Boolean | Default `false` | Major milestone achievement flag |
| `deadline` | Date | No | Due date |
| `priority` | String (Enum) | Yes | `'Low'` \| `'Medium'` \| `'High'` |
| `status` | String (Enum) | Yes | `'To Do'` \| `'In Progress'` \| `'Completed'` |
| `completionDate`| Date | No | Timestamp when task marked Completed |
| `createdAt`| Date | Auto | Creation timestamp |
| `updatedAt`| Date | Auto | Modification timestamp |

### `Deliverable` Model (`src/models/Deliverable.ts`)
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Deliverable identifier |
| `title` | String | Yes | Deliverable title |
| `description`| String | No | Asset details or instructions |
| `projectId`| ObjectId (Ref) | Yes | Foreign key to `Project` |
| `submissionDate`| Date | No | Submission timestamp |
| `status` | String (Enum) | Yes | `'Pending'` \| `'Submitted'` \| `'Approved'` \| `'Revision Required'` |
| `fileUrl` | String | No | URL or base64 file data |
| `fileName` | String | No | Original file name |
| `fileSize` | Number | No | Byte size of attachment |
| `history` | Array | Auto | Revision history array with status notes |

### `Payment` Model (`src/models/Payment.ts`)
| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto | Payment record identifier |
| `projectId`| ObjectId (Ref) | Yes | Foreign key to `Project` |
| `amount` | Number | Yes | Positive payment amount (precision safe) |
| `paymentDate`| Date | Yes | Date funds were received/initiated |
| `paymentMethod`| String (Enum) | Yes | `'Bank Transfer'` \| `'UPI'` \| `'Credit Card'` \| `'PayPal'` \| `'Cash'` \| `'Other'` |
| `paymentStatus`| String (Enum) | Yes | `'Successful'` \| `'Pending'` \| `'Failed'` |
| `description`| String | No | Invoice number or payout description |
| `isAdvancePayment`| Boolean | Default `false` | Retainer/advance deposit marker |
| `createdAt`| Date | Auto | Creation timestamp |
| `updatedAt`| Date | Auto | Modification timestamp |

---

## 3. Database Indexes

To support rapid filtering and search across large data sets:
- **Client**: Text index on `{ name: "text", company: "text", email: "text" }`.
- **Project**: Secondary indexes on `clientId`, `deadline`, `status`, and `priority`.
- **Task**: Compound index on `{ projectId: 1, status: 1, deadline: 1 }`.
- **Payment**: Secondary index on `{ projectId: 1, paymentStatus: 1, paymentDate: -1 }`.
