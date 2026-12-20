# Drive Assist Backend Integration Plan

## Scope and current boundary (updated after Phase 7)

Authentication and the Phase 9 services/provider/bookings workflow now call Laravel Sanctum-backed API endpoints. Service/provider seed records are explicitly marked as demo catalogue content. Customer bookings are stored server-side with pending/accepted/rejected/in-progress/completed/cancelled statuses; they are separate from the local admin demo booking fixtures. Products/cart/checkout/orders, provider approval controls, reviews, payments, and admin CRUD remain demo-only and are not represented as backend features.

## Existing frontend data and state

| Area | Current source and shape | Current persistence |
|---|---|---|
| Parts | `src/data/products.js`: `id`, `name`, `brand`, category name, numeric `price`, description, image URL, specifications, `stock`, `featured`, `createdAt` | Cart stores product IDs and quantities in `drive-assist-cart-v1`; product records remain in fixture/admin demo state |
| Categories | `src/data/categories.js`: category names as strings; admin state expands these into records with `id`, `name`, `description`, `status` | Admin catalog in `drive-assist-admin-demo-v1` |
| Services | Demo seed rows in `service_categories` and `services`; API returns category, description, image, base/provider price, duration, locations, provider IDs, features, and `is_demo` | Laravel database |
| Providers | Demo seed rows in `provider_profiles` and `provider_services`; API returns only approved/active public profiles, service prices, and `is_demo`. Ratings/reviews are not fabricated. | Laravel database |
| Orders | `src/data/sampleOrders.js`: ID, date/status, COD label, delivery details, product IDs/quantities, delivery charge | Admin demo status is saved locally; seed order lines keep item name/brand/image/unit-price snapshots for history |
| Customer bookings | Laravel booking resource: reference, service/provider/customer snapshots, vehicle/schedule/address, price/currency, status, timezone, and timestamps | Laravel database; customer ownership and provider scoping are enforced server-side |
| Admin demo bookings | `src/data/sampleBookings.js`: reference, service/provider IDs, customer/vehicle/schedule fields, price, demo status, creation date | `drive-assist-demo-bookings-v1`; remains isolated for the local Admin Dashboard |
| Users/reviews | `src/data/sampleAdminUsers.js` and `src/data/sampleAdminReviews.js` | Admin demo state; user persistence is intentionally limited to ID, role, and status |

`AdminDataContext` owns the shared in-browser catalog and order fixtures. `CartContext` and `BookingContext` own cart and booking state. These contexts are appropriate for the current offline demo, but should not become a substitute for server-side authorization or transactional rules.

## Recommended database entities

Use relational tables with foreign keys, explicit indexes, timestamps, and soft deletion where records are referenced by order or booking history.

1. **users** — ID, name, normalized unique email, verified timestamp, password hash, account status, timestamps.
2. **roles / user_roles** — customer, provider, and admin roles; enforce assignments server-side. Do not infer access from client state.
3. **provider_profiles** — user ID, public business name, description, contact details, service area, approval status, active status, review metadata.
4. **categories** — stable ID/slug, name, description, active status, sort order; distinct product and service category types if their lifecycle differs.
5. **products** — stable ID/slug, category ID, name, brand, description, currency/price, stock quantity, active/featured flags, timestamps.
6. **product_media** — product ID, storage key, alt text, sort position; store files in private/configured object storage rather than database blobs.
7. **product_specifications** — product ID and validated key/value pairs, or a JSON column if the chosen database and validation policy support it.
8. **services** — stable ID/slug, category ID, name, description, base price, currency, estimated duration, active status, features.
9. **provider_services** — provider ID, service ID, provider-specific price, service area, enabled state.
10. **provider_availability / booking_slots** — provider, timezone, date/time range, capacity, and reservation state. Prevent overlapping confirmed reservations with database-backed constraints/locking.
11. **carts / cart_items** — optional authenticated server cart; user/session owner, product ID, quantity, timestamps. Re-price and validate stock on every write.
12. **orders / order_items** — customer, immutable order number, lifecycle status, currency, item quantities and unit-price/name snapshots, delivery charge, address snapshot, payment state, timestamps.
13. **payments** — order ID, provider/reference, amount/currency, status, idempotency reference, and safe provider metadata only; never store card numbers, CVV, passwords, or payment secrets.
14. **bookings** — customer, provider, service, start/end time, timezone, vehicle details, service address, quoted amount/currency, status, cancellation metadata, timestamps.
15. **booking_status_events** — booking, actor, old/new status, reason, timestamp for an auditable state history.
16. **reviews** — customer, provider/service/order or booking reference, rating, content, moderation status, timestamps; enforce eligibility and one-review rules on the server.
17. **notifications** — user, type, payload, read timestamp; do not use frontend-only notification flags as delivery evidence.
18. **audit_logs** — privileged actor, action, entity, before/after metadata, request correlation ID, timestamp; avoid logging credentials or unnecessary personal data.

For money, retain the current currency context (PKR is implied by the UI) explicitly in the API and database. Prefer integer minor units or a fixed-precision decimal; never use floating-point arithmetic for authoritative totals.

## API contract outline

Version the API (for example `/api/v1`), return stable resource IDs, validation errors in a consistent field-keyed format, and paginate list endpoints. Use server-side filtering/sorting and return authoritative totals/statuses.

| Area | Suggested endpoints | Key rules |
|---|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /me`, `PATCH /me`, `POST /auth/forgot-password`, `POST /auth/reset-password`, email verification endpoints | Use Laravel Sanctum for same-origin SPA sessions with CSRF protection; secure cookies, rate limits, email verification, password hashing, and server-side session invalidation |
| Product catalog | `GET /categories?type=product`, `GET /products`, `GET /products/{product}`, optionally `GET /brands` | Validate filters and page sizes; expose active listings only; search and sort allow-lists; return stock availability without exposing inventory internals |
| Cart | `GET /cart`, `PUT /cart/items/{product}`, `PATCH /cart/items/{product}`, `DELETE /cart/items/{product}` | Revalidate product status, stock and quantity on each request; provide server-calculated subtotal and currency; optionally merge a validated guest cart after login |
| Checkout/orders | `POST /orders`, `GET /orders`, `GET /orders/{order}`, `POST /orders/{order}/cancel` | Recalculate all prices, tax/charges, and stock server-side in one transaction; use idempotency keys; snapshot address and line-item values; expose only the current customer's records |
| Services/providers | Implemented: `GET /service-categories`, `/services`, `/services/{service}`, `/providers`, `/providers/{provider}`, `/providers/{provider}/services` | Active services and approved/active providers only; seed records identify demo data; no sample ratings are returned |
| Availability/bookings | Implemented: `GET /providers/{provider}/availability?service_id=...&date=...`, `POST/GET /bookings`, `GET /bookings/{reference}`, `PATCH /bookings/{reference}/cancel` | Validates assignment, local timezone, availability, and customer cancellation rule; stores provider/service/price/duration snapshots and returns pending status |
| Provider portal | Implemented: `/provider/dashboard`, `/provider/profile`, `/provider/services`, `/provider/availability`, `/provider/bookings` with supported writes | Sanctum provider role, own-profile scoping, approval restrictions, price/schedule management, and explicit booking transitions |
| Reviews | `GET /providers/{provider}/reviews`, `POST /reviews`, `PATCH /admin/reviews/{review}/visibility`, `DELETE /admin/reviews/{review}` | Customer ownership and review eligibility checks; moderation actions are admin-only and audited |
| Admin | `GET/POST /admin/users`, `GET/PATCH /admin/users/{user}`, corresponding resource endpoints for providers, products, categories, services, orders, bookings and reviews | Every route requires server-side admin authorization; validate inputs, use explicit status transition rules, and record privileged actions |
| Media | `POST /admin/products/{product}/media`, `DELETE /admin/media/{media}` | Validate MIME type, size and image decoding; authorize ownership; use generated storage keys and safe public URLs |

Admin list endpoints should support bounded `page`/`per_page`, search, and validated filters. Return pagination metadata, not an unbounded dataset.

## Authentication, authorization, and status policy

- Login/register/profile pages use the Laravel Sanctum API for authentication and basic profile updates. The forgot-password flow remains a UI-only demonstration until a reset endpoint and delivery service are implemented.
- The React route guard uses the authenticated user's returned role to improve navigation. It is not an access-control boundary; protected API routes must enforce authorization on the server.
- Use server-side customer ownership checks for profile, cart, order, booking, and review data.
- Restrict provider actions to the authenticated provider profile and only its services/bookings. Provider self-service is connected; approvals are still not exposed as a provider/admin action in this phase.
- Restrict every `/admin/*` API to an authenticated, authorized admin; consider policies/gates and least privilege, with audit records for approvals, suspensions, status changes, and deletes.
- Model order, booking, provider approval, and review visibility as explicit server-side state machines. Reject illegal transitions even when a client submits a forged status.
- Protect authentication and write endpoints with CSRF/session controls, rate limits, input validation, and appropriate logging. Do not return password hashes or private provider/customer fields in public serializers.

## Order and booking requirements

### Orders

- The browser cart is a convenience only; the server must look up product prices and available stock at checkout.
- Create an order and its item snapshots transactionally; handle stock contention and duplicate submissions safely.
- Define COD as a payment method with an unpaid/collect-on-delivery payment state. Online payment stays unavailable until a real provider and secure callback/webhook flow are implemented.
- Keep original item name, SKU, unit price, currency, quantity, delivery charge, and delivery address on the order even if catalog records later change or are removed.
- Separate order fulfillment status from payment status. The existing admin status labels are demo values, not an authoritative workflow contract.

### Bookings

- Resolve service/provider compatibility from server records, not client `providerIds`.
- Use server-owned provider availability, timezone-aware slot calculation, locking/unique reservations, and defined hold expiry.
- Persist customer contact/address and vehicle registration only under a documented retention policy and access restrictions. The demo currently deliberately omits those fields from localStorage.
- Return `requested`, `accepted`, `in_progress`, `completed`, `cancelled`, or `rejected` transitions with actor/timestamps; distinguish a request from a confirmed appointment in both the API and UI.
- Cancellation, rescheduling, notifications, and provider response deadlines require explicit business rules before implementation.

## Frontend integration architecture

Keep current sample fixtures as an offline/demo adapter for business modules that do not yet have APIs. Authentication and the services/provider/bookings phase are API-backed. The local admin booking context intentionally remains separate. For subsequent integrations:

1. Define typed-by-convention request/response shapes and error contracts before wiring screens.
2. Add a single same-origin HTTP client under `src/api/` for credentials, CSRF initialization, JSON parsing, timeouts, and structured API errors.
3. Put resource calls in feature-owned modules (for example `features/parts/api/products.js`, `features/orders/api/orders.js`, `features/bookings/api/bookings.js`) rather than calling `fetch` from components.
4. Separate the demo repository from the API repository behind a small feature data-access boundary; select demo mode explicitly, never silently fall back to fixtures on a failed production API request.
5. Replace local cart authority with server recalculation after authentication while retaining a clearly labelled guest-cart experience if required.
6. Load order history from authenticated endpoints; customer booking history/details/cancellation already use the API. The provider portal also updates its own booking statuses through role-protected endpoints.
7. Keep transient form state local. Do not persist passwords, payment credentials, checkout contact details, or registration data in browser storage.
8. Add contract/integration tests for authorization, validation, transactional totals/stock, and booking availability before enabling real checkout or provider confirmation.

## Suggested delivery sequence

1. Agree on currency, product fitment, service areas, provider approval, booking lifecycle, COD, cancellation, and data-retention policies.
2. Define OpenAPI/API error contracts and migrations for users, roles, catalog, providers, carts, orders, bookings, and reviews.
3. Implement Sanctum authentication, verification, ownership policies, admin authorization, throttling, and audit logging.
4. Implement read-only catalog/provider endpoints and replace listing/profile fixture reads behind the data-access boundary.
5. Implement server cart and checkout with authoritative pricing, stock handling, order snapshots, and COD state; keep online payment disabled.
6. Implement provider availability and booking transactions/status workflows; wire customer and admin booking screens.
7. Implement reviews/moderation and remaining admin CRUD with role policy tests.
8. Add deployment secrets/configuration, observability, backups, retention controls, API integration tests, and browser journey tests; remove demo banners only when each capability is truly live.

## Open decisions and limitations

- The UI displays PKR-style `Rs` amounts but fixtures contain no explicit currency field.
- Product category names are currently strings; they should become stable category IDs on the API.
- Sample provider ratings are not exposed as real ratings. Demo availability comes from seeded weekly provider schedules; booking slots are calculated by the API in `Asia/Karachi`.
- Login, customer/provider registration, current-user restoration, logout, and basic profile updates use the Laravel API. Bearer tokens are stored in sessionStorage by default or localStorage when “Remember me” is selected; they remain JavaScript-accessible and are not an HttpOnly-cookie session.
- The frontend does not call the admin access-check endpoint during route rendering. Admin dashboard data and CRUD actions remain local demo state; server-side admin APIs are still required.
- Password recovery remains a UI-only flow with no matching backend endpoint.
- Demo checkout does not create an order record; order history remains separate sample data.
- Customer booking requests are persisted in the configured development database, but the seeded services/providers are demo records. Production still requires reviewed retention, notification, cancellation, rescheduling, audit, and booking-concurrency policies.
