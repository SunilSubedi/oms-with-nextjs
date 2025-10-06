# Order Management System (OMS) — Advanced Edition

> Full, production-ready documentation for an **Advanced Order Management System (OMS)** built with **Next.js**, **Node.js**, **PostgreSQL**, and **Prisma**. This includes authentication (email/password with NextAuth.js), role-based access control (Admin / Manager / User), order lifecycle, analytics dashboard, seed scripts, CI/CD and deployment guidance.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Architecture & Data Flow](#architecture--data-flow)
4. [Tech Stack](#tech-stack)
5. [Folder Structure](#folder-structure)
6. [Installation & Local Setup](#installation--local-setup)
7. [Environment Variables](#environment-variables)
8. [Database Schema (Prisma)](#database-schema-prisma)
9. [Migrations & Seeding](#migrations--seeding)
10. [Authentication & Authorization](#authentication--authorization)
11. [API Documentation (Endpoints)](#api-documentation-endpoints)
12. [Frontend Pages & Components](#frontend-pages--components)
13. [Testing](#testing)
14. [Deployment](#deployment)
15. [Monitoring & Backups](#monitoring--backups)
16. [Troubleshooting & FAQ](#troubleshooting--faq)
17. [Contributing](#contributing)
18. [License & Author](#license--author)

---

## Project Overview

The OMS (Advanced) allows organizations to manage products, customers, and orders with role-based permissions, order status tracking, and an analytics dashboard. The system demonstrates a modern full-stack approach with type safety and a developer-friendly workflow.

Key goals:

- Strong typing (TypeScript) across stack
- Fast API using Next.js route handlers
- Reliable ORM with Prisma
- Secure authentication with NextAuth (email/password or OAuth)
- Role-based access control for Admin/Manager/User
- Clear CI/CD and deployment instructions

---

## Features

- Authentication: Email/password signup, login, password reset (NextAuth), email verify with otp
- Authorization: Roles (Admin, Manager, User) and RBAC middleware
- Products: Full CRUD with stock management
- Customers: CRUD and customer profiles
- Orders: Create, update, cancel, status transitions (Pending → Confirmed → Shipped → Delivered → Cancelled)
- Inventory: Stock decrement on order creation and restock flow
- Analytics: Order counts, revenue by day/week/month, top products
- Audit logs: Track actions (who created/updated resources)
- Admin dashboard: User management and system metrics
- API with typed request/response examples and input validation (Zod)
- Seed scripts for demo data and tests

---

## Architecture & Data Flow

High level:

```
Client (Next.js pages - SSR/CSR) <--> Next.js Route Handlers (API) <--> Prisma Client <--> PostgreSQL
                                           ^
                                      NextAuth (session & adapter)
```

- Frontend uses Next.js App Router (React Server Components + Client components). Important interactive parts (forms, dashboard charts) are client components.
- API implemented as Next.js Route Handlers (`src/app/api/*/route.ts`), using Prisma for DB access.
- Authentication with NextAuth using Prisma Adapter; sessions are JWT-based by default (or database sessions).
- RBAC checks are implemented in a middleware function used by server routes and server components (server-side enforcement).

---

## Tech Stack

- Next.js 15+ (App Router) with TypeScript
- Node.js (runtime)
- PostgreSQL (hosted on Neon / Supabase / self-hosted)
- Prisma ORM (migrations, client)
- NextAuth.js (auth + Prisma adapter)
- Tailwind CSS (styling)
- SWR or React Query (client state / caching)
- Zod (input validation)
- Chart.js or Recharts (analytics)
- Jest + Testing Library (tests)

---

## Folder Structure

```
project-oms/
├─ prisma/
│  └─ schema.prisma
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx
│  │  ├─ page.tsx                   # Dashboard (server component)
│  │  ├─ admin/                      # Admin area (server + client comps)
│  │  ├─ products/
│  │  │  └─ page.tsx
│  │  ├─ customers/
│  │  │  └─ page.tsx
│  │  ├─ orders/
│  │  │  ├─ page.tsx
│  │  │  └─ [id]/page.tsx
│  │  └─ api/
│  │     ├─ products/route.ts
│  │     ├─ customers/route.ts
│  │     ├─ orders/route.ts
│  │     └─ auth/[...nextauth]/route.ts
│  ├─ lib/
│  │  ├─ prisma.ts
│  │  ├─ auth.ts
│  │  └─ rbac.ts
│  └─ components/
│     ├─ ui/ (Buttons, Inputs, Cards)
│     ├─ charts/ (Analytics)
│     └─ forms/ (ProductForm, OrderForm)
├─ scripts/
│  └─ seed.ts
├─ .env
├─ package.json
└─ README.md
```

---

## Installation & Local Setup

1. Clone repository:

```bash
git clone https://github.com/yourusername/oms-advanced.git
cd oms-advanced
```

2. Install dependencies:

```bash
npm install
# or
pnpm install
```

3. Create `.env` (see [Environment Variables](#environment-variables)).

4. Initialize database and run migrations:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

5. Seed demo data (optional):

```bash
node --loader ts-node/esm scripts/seed.ts
```

6. Run development server:

```bash
npm run dev
# open http://localhost:3000
```

---

## Environment Variables

Create a `.env` file at project root and fill values:

```env
DATABASE_URL="postgresql://user:password@host:5432/omsdb"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="a-very-secure-random-string"
NEXTAUTH_JWT_SECRET="another-secure-secret"
NEXT_PUBLIC_ANALYTICS_KEY="optional-analytics-key"
```

> Use a secure, long random string for `NEXTAUTH_SECRET`. In production, set `DATABASE_URL` to your managed Postgres and set env variables in your hosting provider (Vercel, Fly, etc.).

---

## Database Schema (Prisma)

Below is a recommended Prisma schema for the advanced OMS.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            Int       @id @default(autoincrement())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  role          Role      @default(USER)
  accounts      Account[]
  sessions      Session[]
  orders        Order[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Product {
  id        Int       @id @default(autoincrement())
  sku       String    @unique
  name      String
  description String?
  price     Float
  stock     Int       @default(0)
  orders    OrderItem[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Customer {
  id        Int       @id @default(autoincrement())
  name      String
  email     String?   @unique
  phone     String?
  address   String?
  orders    Order[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Order {
  id          Int        @id @default(autoincrement())
  orderNumber String     @unique
  customerId  Int?
  userId      Int?       // who created the order
  status      OrderStatus @default(PENDING)
  totalAmount Float
  items       OrderItem[]
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  customer Customer? @relation(fields: [customerId], references: [id])
  user     User?     @relation(fields: [userId], references: [id])
}

model OrderItem {
  id        Int     @id @default(autoincrement())
  orderId   Int
  productId Int
  quantity  Int
  unitPrice Float
  total     Float   // unitPrice * quantity

  order   Order   @relation(fields: [orderId], references: [id])
  product Product @relation(fields: [productId], references: [id])
}

enum Role {
  ADMIN
  MANAGER
  USER
}

enum OrderStatus {
  PENDING
  CONFIRMED
  SHIPPED
  DELIVERED
  CANCELLED
}
```

**Notes**:

- `OrderItem` separates order line items from `Order` for normalization and easier analytics.
- `User.role` supports RBAC; `ADMIN` has full access.

---

## Migrations & Seeding

### Migrations

Whenever schema changes:

```bash
npx prisma migrate dev --name descriptive_change
npx prisma generate
```

### Seed script (example using Prisma client)

Create `scripts/seed.ts` (TypeScript) to populate demo users, products, customers, and orders. Example snippet:

```ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // create admin user (password handled by NextAuth adapter OR create locally for tests)
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    },
  });

  // sample products
  await prisma.product.createMany({
    data: [
      { sku: "SKU-001", name: "Widget A", price: 19.99, stock: 100 },
      { sku: "SKU-002", name: "Widget B", price: 29.99, stock: 50 },
    ],
  });

  // sample customer
  const customer = await prisma.customer.create({
    data: { name: "John Doe", email: "john@example.com" },
  });

  // sample order
  const product = await prisma.product.findUnique({
    where: { sku: "SKU-001" },
  });
  if (product) {
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,
        customerId: customer.id,
        totalAmount: product.price * 2,
        items: {
          create: [
            {
              productId: product.id,
              quantity: 2,
              unitPrice: product.price,
              total: product.price * 2,
            },
          ],
        },
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
```

Run seed with ts-node or compile to JS:

```bash
node --loader ts-node/esm scripts/seed.ts
```

---

## Authentication & Authorization

### NextAuth (recommended setup)

Use NextAuth with the Prisma adapter for user and session persistence.

Install:

```bash
npm i next-auth @next-auth/prisma-adapter bcrypt
```

Example `src/app/api/auth/[...nextauth]/route.ts` simplified:

```ts
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        if (!user) return null;
        // verify password against hashed password stored in a separate table or in user (you can create Password model)
        const valid = await bcrypt.compare(
          credentials.password,
          userHashedPassword
        );
        if (!valid) return null;
        return user;
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token, user }) {
      session.user.role = token.role;
      return session;
    },
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
```

> For production, prefer OAuth providers or email verification flows. Store hashed passwords securely (bcrypt/argon2) and consider a separate `Credential` model if you need extra fields.

### RBAC Middleware (Server-side)

Create `src/lib/rbac.ts` with helper `requireRole(roles)` to check session role on server routes and pages.

```ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function requireRole(requiredRoles: string[]) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");
  if (!requiredRoles.includes(session.user.role)) throw new Error("Forbidden");
  return session;
}
```

Use `requireRole(["ADMIN", "MANAGER"])` at top of API route handlers to enforce access.

---

## API Documentation (Endpoints)

All endpoints are under `/api`. Below are the most important ones with example requests and responses. Use `Content-Type: application/json` and include `Authorization: Bearer <token>` if using JWT sessions.

### Products

- `GET /api/products` — List products
  - Response: `200 OK`
  ```json
  [
    {
      "id": 1,
      "sku": "SKU-001",
      "name": "Widget A",
      "price": 19.99,
      "stock": 100
    }
  ]
  ```
- `POST /api/products` — Create product (Admin/Manager)
  - Body:
  ```json
  { "sku": "SKU-003", "name": "Widget C", "price": 9.99, "stock": 200 }
  ```
  - Response: `201 Created` → created product object
- `PUT /api/products/:id` — Update product (Admin/Manager)
- `DELETE /api/products/:id` — Delete product (Admin only)

### Customers

- `GET /api/customers` — List customers
- `POST /api/customers` — Create customer
- `PUT /api/customers/:id` — Update customer
- `DELETE /api/customers/:id` — Delete customer

### Orders

- `GET /api/orders` — List orders (Admin/Manager sees all; User sees own)
- `GET /api/orders/:id` — Get order details (RBAC enforced)
- `POST /api/orders` — Create a new order
  - Body example:
  ```json
  {
    "customerId": 1,
    "items": [{ "productId": 1, "quantity": 2 }]
  }
  ```
  - Server actions:
    1. Validate items and stock
    2. Decrement product stock
    3. Create Order and OrderItem rows
    4. Calculate `totalAmount`
  - Response: `201 Created` with order object
- `PUT /api/orders/:id/status` — Update order status (Manager/Admin)
  - Body: `{ "status": "CONFIRMED" }`

### Auth

- `POST /api/auth/callback/credentials` — (handled by NextAuth credentials provider)
- `POST /api/auth/signout` — Sign out user

**Input Validation**: All write endpoints should validate body payloads using Zod schemas and return `400 Bad Request` when invalid.

**Errors**: Standardize error format:

```json
{
  "error": {
    "message": "Stock insufficient for product SKU-001",
    "code": "INSUFFICIENT_STOCK"
  }
}
```

---

## Frontend Pages & Components

### Key Pages

- `/` — Dashboard (analytics cards & charts)
- `/auth/signin` — Sign in page (NextAuth sign-in)
- `/products` — Product list, create/edit product modal
- `/products/[id]` — Product detail
- `/customers` — Customer list & profile
- `/orders` — Order list & quick create
- `/orders/[id]` — Order detail & status update
- `/admin/users` — Admin user management

### Components

- `ProductForm` — Create / Update
- `OrderForm` — Add items, choose customer, preview totals
- `ProtectedRoute` — Client helper to redirect unauthorized users
- `ServerProtected` — Server-side function to require session/role for server components

### Analytics

- Revenue over time chart (grouped by day/week/month via Prisma's `groupBy` or raw SQL)
- Top selling products (top N by quantity sold)
- Inventory alerts (products with stock below threshold)

---

## Testing

### Unit / Integration

- Use **Jest** and **Testing Library** for React component tests and API route handlers.
- Use `prisma-test-utils` or a test DB for integration tests. `DATABASE_URL` for tests can point to a separate Postgres container.

### Example test script in `package.json`

```json
"scripts": {
  "test": "jest --watchAll",
  "test:ci": "jest --runInBand"
}
```

---

## Deployment

### Production Checklist

- Set `DATABASE_URL` to production Postgres
- Set `NEXTAUTH_URL` to live domain and `NEXTAUTH_SECRET` to a secure string
- Use environment variables for all secrets
- Use a managed Postgres (Neon, Supabase, AWS RDS)
- Enable HTTPS and secure cookies

### Deploying to Vercel

1. Push repo to GitHub.
2. Import project in Vercel and set root to project root (auto-detect Next.js).
3. Add environment variables in Vercel dashboard.
4. Set up Postgres and add `DATABASE_URL` in Vercel env.

### Database Migrations in CI/CD

- Use `prisma migrate deploy` in your deployment pipeline to apply migrations in production (not `migrate dev`).

Example GitHub Actions job snippet:

```yaml
- name: Apply DB migrations
  run: npx prisma migrate deploy --preview-feature
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

---

## Monitoring & Backups

- Enable Postgres automated backups (host provider feature)
- Use Sentry for error monitoring
- Use log aggregation (Datadog / Logflare)
- Create periodic backup script using `pg_dump`

---

## Troubleshooting & FAQ

**Q: 404 on `/` after adding Prisma**  
A: If you have a root `app/` folder generated by Prisma (e.g., `app/generated/prisma`), Next.js may detect it as the App Router. Solution: regenerate Prisma client into `node_modules` (default) or move your Next.js `app/` folder to project root and ensure no conflicting `app/` folders exist. Update `generator` in `schema.prisma` if needed:

```prisma
generator client { provider = "prisma-client-js" }
```

**Q: "PrismaClient is already in use" error in Next.js?**  
A: Reuse a global prisma client in development to avoid multiple instances. Example `src/lib/prisma.ts`:

```ts
import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma ?? new PrismaClient();
if (process.env.NODE_ENV === "development") global.prisma = prisma;
```

**Q: Password hashing/storage**  
A: Use bcrypt/argon2. If using NextAuth Credentials provider, store hashed password in a secure field and compare with `bcrypt.compare` during authorize.

**Q: How to implement real-time order updates?**  
A: Use WebSockets (Socket.io) or server-sent events (SSE). For scale, use a pub/sub (Redis) to propagate events across instances.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/awesome`)
3. Run tests and linting locally
4. Submit a PR with clear description and testing steps

Please follow commit message conventions and include tests for new features.

---

## License & Author

MIT License — feel free to reuse and adapt for personal or commercial projects.

**Author**: Sunil Subedi — Full-Stack Developer (Next.js, Node.js, Prisma) — Australia

---

If you want, I can:

- Write **all** API route files and frontend pages for this advanced OMS.
- Generate the Prisma migration and seed scripts for you to run locally.
- Add GitHub Actions CI/CD workflow and Vercel deployment config.
  Tell me which tasks you want me to perform next and I’ll generate them right away.
