# Drive Assist Backend Setup

The Laravel API lives in `backend/` and is a separate project from the React/Vite frontend. It provides Sanctum authentication, services/providers/bookings, product catalog, server-side cart and COD/demo checkout, orders, reviews, notifications, and role-protected admin endpoints. Payment processing, email/SMS delivery, and deployment are not implemented.

## Prerequisites

- PHP 8.2+ with `openssl`, `mbstring`, `pdo_mysql`, and `tokenizer` enabled.
- Composer 2.
- MySQL 8+ or MariaDB 10.4+ running locally.
- Node.js is needed only for the existing Vite frontend.

The checked development environment has PHP 8.2.12, Composer 2.10.3, MariaDB 10.4.32, and Laravel 12.77.0.

## Install and configure

In PowerShell, from the repository root:

```powershell
Set-Location .\backend
Copy-Item .env.example .env
composer install
php artisan key:generate
```

Edit `backend/.env` for the local MySQL account. The application is configured for its own database named `drive_assist`; do not point it at another project's database.

```dotenv
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=drive_assist
DB_USERNAME=root
DB_PASSWORD=
FRONTEND_URL=http://localhost:5173
FRONTEND_URL_ALTERNATE=http://127.0.0.1:5173
```

Set `DB_PASSWORD` to the password for your local MySQL account if one is configured. Do not commit `.env` or put real credentials in `.env.example`.

Create the dedicated database once, if it does not exist. This command creates only `drive_assist`; it does not drop or reset any database:

```sql
CREATE DATABASE drive_assist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then apply schema migrations:

```powershell
php artisan migrate
php artisan migrate:status
```

The migrations create authentication and provider tables, the service catalogue and availability, bookings, product categories/products, carts/cart items, orders/order items, reviews, notifications, and administrator preferences. The commerce migrations are additive; never use `migrate:fresh`, `db:wipe`, or reset commands on the development database.

Seed clearly-labelled sample service, provider, product, category, and car records after migrations:

```powershell
php artisan db:seed --class=ServiceCatalogSeeder
php artisan db:seed --class=ProductCatalogSeeder
php artisan db:seed --class=CarComparisonSeeder
```

The service/provider seeders create fictional demo profiles across the active service categories, with approval states retained when rerun. They do not seed customer bookings or create usable provider credentials. The car seed contains manually entered, source-attributed Pakistan market listings plus explicitly fictional comparison vehicles; it does not scrape or synchronize source websites. PakWheels source update dates are stored when published; the Kia Lucky Motor Corporation price list and other pages without a published update date use the date checked. Do not treat ex-factory values as on-road prices or used-market asking prices as sale prices. Some unverified specifications are left empty. Source terms/licensing have not been independently cleared for production reuse, and no third-party image assets are copied. Register a provider through the API to create a provider account.

## Optional admin account seeding

Public registration accepts only customer/provider roles. To create an admin explicitly, set these values in the ignored local `.env` first; the password must be at least 12 characters:

```dotenv
ADMIN_SEED_NAME=Local Admin
ADMIN_SEED_EMAIL=admin@example.test
ADMIN_SEED_PHONE=+92 300 0000000
ADMIN_SEED_PASSWORD=use-a-local-secret-of-at-least-12-characters
```

Then run:

```powershell
php artisan db:seed --class=AdminUserSeeder
```

The default `db:seed` does not create accounts. The admin seeder refuses to run when any required setting is missing.

## Development role test accounts

To create a separate admin, customer, and pending provider test account, set the `DRIVE_ASSIST_TEST_*` values in the ignored local `backend/.env`. Use unique email addresses and passwords of at least 20 characters. The dedicated seeder only runs when `APP_ENV=local` and `DB_DATABASE=drive_assist`; it hashes passwords, makes each user active, and creates the provider profile with pending approval. It never updates or deletes existing users. On reruns, matching active accounts are skipped and their password or provider approval status is preserved.

```powershell
php artisan config:clear
php artisan db:seed --class=DevelopmentTestAccountsSeeder
```

The admin credentials are environment-only; public registration still cannot create admin accounts. Use `/login` in the React app or `POST /api/login` against the API to sign in. To approve the provider, sign in with the test admin, open `/admin/providers`, and approve the matching business. The equivalent backend action is `PATCH /api/admin/providers/{provider-slug}/approval` with `{"status":"approved"}`. Pending providers may use permitted profile/dashboard routes, but booking and other approval-gated actions remain forbidden until approved.

Do not commit the local `.env` or its passwords. Keep these accounts limited to the local development database.

## Run the API

From `backend/`:

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

The health endpoint is `http://127.0.0.1:8000/up`. API requests use `http://127.0.0.1:8000/api`. The API allows the configured Vite origins and uses bearer-token authentication; CORS credentials/cookie authentication are disabled.

The frontend defaults to `http://127.0.0.1:8000/api`. To override it, copy the repository-root `.env.example` to `.env.local` in the repository root and set `VITE_API_BASE_URL`; restart Vite after changing the value.

## Authentication endpoints

Send JSON with `Accept: application/json` and `Content-Type: application/json`. Validation failures return `422` with Laravel's `message` and field-keyed `errors`. Protected routes require `Authorization: Bearer <token>`. Auth routes are rate-limited to five requests per minute per client IP. Issued personal access tokens expire after seven days; logout revokes the current token.

### Register a customer

`POST /api/register`

```json
{
  "name": "Jordan Lee",
  "email": "jordan@example.test",
  "phone": "+92 300 1234567",
  "role": "customer",
  "password": "replace-with-a-strong-password",
  "password_confirmation": "replace-with-a-strong-password"
}
```

Returns `201 Created`:

```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "Jordan Lee",
      "email": "jordan@example.test",
      "phone": "+92 300 1234567",
      "role": "customer",
      "provider_profile": null,
      "created_at": "2026-12-20T00:00:00.000000Z"
    },
    "token": "<returned-once>"
  },
  "message": "Account created successfully."
}
```

### Register a provider

Use `role: "provider"` and include provider fields. New providers start with `approval_status: "pending"`; registration does not approve them.

```json
{
  "name": "Sam Provider",
  "email": "sam@example.test",
  "phone": "+92 300 1234567",
  "role": "provider",
  "business_name": "Northside Auto Care",
  "service_category": "repair",
  "address": "45 Example Road",
  "password": "replace-with-a-strong-password",
  "password_confirmation": "replace-with-a-strong-password"
}
```

Accepted service categories: `repair`, `towing`, `ev-charging`, `tyres`, `inspection`, `detailing`, and `other`.

### Login

`POST /api/login`

```json
{
  "email": "jordan@example.test",
  "password": "replace-with-a-strong-password"
}
```

Returns `200 OK` using the same `data.user` and `data.token` structure as registration. Invalid credentials return `401 Unauthorized` with a generic message.

### Current user

`GET /api/user` — requires a bearer token. Returns `{ "data": { ...user fields... } }`; password hashes and token hashes are never serialized.

### Update profile

`PUT /api/user/profile` or `PATCH /api/user/profile` — requires a bearer token.

```json
{
  "name": "Jordan Lee",
  "email": "jordan@example.test",
  "phone": "+92 300 7654321"
}
```

Provider accounts may additionally send `provider_profile` with only `business_name`, `service_category`, `description`, and/or `address`. The endpoint prohibits `role` and `password` changes. Updating an email clears its verification timestamp.

Returns `200 OK` with `{ "data": { ...updated user... }, "message": "Profile updated successfully." }`.

### Logout

`POST /api/logout` — requires a bearer token. Revokes only the current token and returns:

```json
{
  "data": null,
  "message": "Signed out successfully."
}
```

### Role authorization probe

`GET /api/admin/access-check` is a minimal, protected authorization check for testing the admin middleware. It is not an admin dashboard API. The route requires a token belonging to a user whose server-side role is `admin`; a customer/provider receives `403 Forbidden`.

## Products, cart, checkout, and orders

Product catalogue and active product categories are public. Cart, checkout, and order history require a customer bearer token. Prices, totals, stock checks, order snapshots, inventory updates, and idempotency are handled on the server. Guest cart merge validates each product and quantity before merging.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products`, `/api/products/{id}` | Public | Browse and read active products |
| GET | `/api/product-categories` | Public | List active product categories |
| GET/POST/DELETE | `/api/cart`, `/api/cart/items`, `/api/cart/items/{product}` | Customer | Read, modify, or clear the account cart |
| POST | `/api/cart/merge` | Customer | Merge a validated guest cart |
| POST | `/api/orders` | Customer | Create an order from the server cart |
| GET | `/api/orders`, `/api/orders/{reference}` | Customer | Read only the signed-in customer's orders |
| PATCH | `/api/orders/{reference}/cancel` | Customer | Cancel an eligible order and restore stock |

## Car comparison

The public comparison catalog is database-backed and does not require authentication. Search and filter values are optional; list responses use the standard Laravel pagination metadata.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/cars?search=...&brand=...&model=...&fuel_type=...&price_min=...&price_max=...` | Public | Search active cars by brand, model/variant, fuel, and overlapping price range |
| GET | `/api/cars/{id}` | Public | Read one active car's stored specifications |
| GET | `/api/cars/compare?ids[]=1&ids[]=2` | Public | Return specifications for 2–4 distinct active car IDs, in request order |
| GET | `/api/admin/cars` | Admin | Search and manage active or inactive car records |
| POST | `/api/admin/cars` | Admin | Create a car record |
| PUT/PATCH | `/api/admin/cars/{id}` | Admin | Update car specifications and catalog status |
| DELETE | `/api/admin/cars/{id}` | Admin | Deactivate a car without removing its record |

Comparison IDs are validated against active database records. Car resources include brand/model/variant, model year, assembly/import status, exact or ranged price, price basis, source name/URL and source/check dates, fuel type, exact or ranged engine/efficiency values, transmission, seating, body type, optional additional specifications, and an `is_demo` marker. Ex-factory prices are distinct from used-market asking prices; the latter are not confirmed transactions. Price and source update dates later than the current date must not be added as verified market data. If a source does not publish an update date, record the check date and display that limitation. Do not copy external vehicle images without confirming reuse rights. Admin endpoints are protected by Sanctum and the `admin` role middleware.

The current seed includes a Suzuki Alto VXR Upgraded ex-factory listing sourced from PakWheels (source update date 2025-10-23) and five Toyota Prius variant asking-price entries sourced from PakWheels (source update date not published; checked 2026-01-02). Prius entries intentionally have no model year, seating capacity, or body type because the cited page does not consistently specify those values. The previous fictional Drive Assist development cars remain marked as demo records and are not market data. The seed contains no licensed vehicle images.

Add a cart item with `POST /api/cart/items`:

```json
{ "product_id": "brake-pad-set", "quantity": 2 }
```

Checkout with `POST /api/orders` (or send `Idempotency-Key` header instead of `idempotency_key`):

```json
{
  "customer_name": "Jordan Lee",
  "customer_email": "jordan@example.test",
  "customer_phone": "+92 300 1234567",
  "delivery_address": "45 Example Road",
  "delivery_city": "Lahore",
  "payment_method": "cod",
  "idempotency_key": "checkout-session-unique-key"
}
```

Checkout returns an `OrderResource` under `data`, including `reference`, `status`, `payment_status`, `subtotal`, `delivery_fee`, `total`, currency, delivery snapshot, and item snapshots. The server ignores client-supplied prices. COD is unpaid until collection; `demo` is a non-transactional demonstration option. There is no payment gateway.

## Reviews, notifications, and admin API

Customers may submit a product review after a delivered order, or a provider/service review using a completed booking reference. New reviews are pending moderation. Public review endpoints return approved reviews only.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products/{id}/reviews`, `/api/providers/{id}/reviews`, `/api/services/{id}/reviews` | Public | Read approved reviews and rating metadata |
| POST | `/api/reviews` | Customer | Submit eligible review for moderation |
| GET | `/api/user/reviews` | Customer | List own submitted reviews |
| GET | `/api/notifications`, `/api/notifications/unread-count` | Authenticated | Read only the current user's notifications |
| PATCH/DELETE | `/api/notifications/{id}/read`, `/api/notifications/read-all`, `/api/notifications/{id}` | Authenticated | Manage own notifications |

All `/api/admin/*` routes require a Sanctum token with the server-side `admin` role. They include dashboard statistics; paginated user, provider, product, category, service, order, booking, and review lists; and the corresponding supported updates. User updates cannot change roles, provider approvals are persisted separately, order status transitions are validated, and the admin booking endpoint currently supports cancellation only. Product/service deletion deactivates records to preserve order/booking history; categories with products are deactivated instead of removed. These are database-backed development endpoints, not production authorization certification.

## Services, providers, bookings, and availability

Public directory endpoints return active services and only approved, active providers. Sample catalogue/profile records have `is_demo: true`; provider ratings and reviews are not fabricated. Provider resources include the service categories inferred from active provider-service assignments so multi-category providers can be discovered under every category they serve.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/service-categories` | Public | Active service categories |
| GET | `/api/services`, `/api/services/{service}` | Public | Active service directory and details |
| GET | `/api/providers?category={service_category_id}`, `/api/providers/{provider}` | Public | Approved, active provider directory/details; category filtering uses linked active services |
| GET | `/api/providers/{provider}/services` | Public | Services and that provider's price/duration |
| GET | `/api/providers/{provider}/availability?service_id=...&date=YYYY-MM-DD` | Public | Currently available start times; response includes timezone and provider price |
| GET/POST | `/api/bookings` | Customer | List the signed-in customer's bookings or submit a booking request |
| GET/PATCH | `/api/bookings/{reference}`, `/api/bookings/{reference}/cancel` | Customer | View/cancel own upcoming pending request |
| GET | `/api/provider/dashboard`, `/api/provider/bookings` | Provider | Provider summary and own bookings (approval required for bookings) |
| PATCH | `/api/provider/bookings/{reference}/decision` | Approved provider | Accept or reject a pending booking |
| PATCH | `/api/provider/bookings/{reference}/status` | Approved provider | Move accepted → in progress → completed |
| PATCH | `/api/provider/profile` | Provider | Update own business profile |
| GET/PUT | `/api/provider/services` | Provider | View service catalogue; approved providers update own prices/services |

Seeded sample providers provide approved demo coverage for each active service, including EV charging, towing, tyre repair, inspection, cleaning, detailing, mechanical repair, and battery services. They are explicitly labelled as demo profiles and are not real or verified businesses. Re-running `ServiceCatalogSeeder` does not reset a provider's approval or activation decision.
| GET/PUT | `/api/provider/availability`, `/api/provider/availability/weekly` | Provider | View and replace own weekly slots |
| POST/DELETE | `/api/provider/availability/blocks`, `/api/provider/availability/blocks/{id}` | Approved provider | Add/remove own future unavailability |

Booking creation uses the authenticated customer account for customer name/phone. Example:

```json
{
  "service_id": "ev-charging",
  "provider_id": "voltway-charge",
  "date": "2027-01-15",
  "time": "11:00",
  "vehicle_make": "Toyota",
  "vehicle_model": "Corolla",
  "vehicle_registration": "ABC-123",
  "address": "45 Example Road, Lahore",
  "instructions": "Please call on arrival."
}
```

The server validates service/provider assignment and availability, stores a price/duration/name snapshot, and returns a `pending` request. Provider acceptance is a separate API action; no payment is collected. Booking statuses are `pending`, `accepted`, `rejected`, `in_progress`, `completed`, and `cancelled`. Customers may cancel only their own upcoming `pending` requests. Provider actions are scoped to the authenticated provider profile.

## Frontend authentication integration

The React authentication pages use these endpoints through the shared client in `src/api/`. Registration and login expect `data.user` and `data.token`; current-user and profile endpoints expect `data` to contain the user resource. Laravel field-keyed validation errors are mapped to matching form controls.

| Existing form value | API field |
|---|---|
| `fullName` (customer) / `ownerName` (provider) | `name` |
| `accountType` | `role` (`customer` or `provider`) |
| `confirmPassword` | `password_confirmation` |
| `businessName` | `business_name` |
| `serviceCategory` | `service_category` |
| `businessAddress` | `address` |
| Profile `fullName` | `name` |
| Login `email`, `password` | `email`, `password` |

The login form's `remember` checkbox selects browser token persistence only; it does not change server token lifetime. Tokens are stored in sessionStorage by default and localStorage when “Remember me” is checked. Neither passwords nor profile data are stored there. Bearer tokens are accessible to JavaScript and therefore remain exposed to XSS; this local academic-project strategy is not an HttpOnly-cookie design. The frontend guard is for user experience only; protected backend routes must enforce authorization. The forgot-password UI has no matching reset endpoint, so password recovery is not integrated.

The customer parts catalogue, account cart, checkout, and order history call the Laravel API. Admin pages load and mutate database-backed admin resources. Product/provider reviews and notification list/count actions also use the API. Provider/service directory, customer bookings, and provider self-service use the Laravel API. Browser token persistence is unchanged: sessionStorage by default, localStorage only when the user selects “Remember me”. The SPA route guard is not a security boundary.

## Tests and migration safety

Run the backend tests from `backend/`:

```powershell
php artisan test
```

The test suite forces SQLite `:memory:` so test migrations and fixtures cannot modify MySQL data. To verify the configured MySQL connection, first confirm that `DB_DATABASE=drive_assist` points to the dedicated development database, then run `php artisan migrate:status`. Do not use `migrate:fresh`, `db:wipe`, or reset commands against a database containing data.

For the development database, the additive commerce/review/admin-preference migrations were applied to `drive_assist` and `ProductCatalogSeeder` was run. Use `php artisan migrate` after pulling future additive changes; it does not reset tables.

## Implemented scope and remaining work

- Implemented: Laravel REST API foundation, MySQL configuration, Sanctum bearer tokens, customer/provider registration, login/logout, current-user/profile endpoints, provider profile creation, role middleware, protected authorization probe, CORS allow-list, migrations, service/provider directory, availability, booking workflow, provider portal endpoints, and tests.
- Implemented: React authentication, service/provider directory and portal, customer bookings, product catalogue, account cart/guest cart merge, COD/demo checkout and order history, admin resource management, review moderation/submission, and notifications.
- Not implemented: email verification/password-reset delivery, payment gateway, product image upload/storage, production hosting, or production-grade operational controls.
- Admin routes remain a UI convenience only; Laravel role middleware is the security authority.
