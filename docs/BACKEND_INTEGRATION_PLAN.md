# Drive Assist Backend Integration Plan

## Scope and current boundary (updated after Phases 8-10)

The Laravel 12 API now backs authentication, products/categories, cart/checkout/orders, services/providers/bookings, reviews, notifications, and admin management. The React app calls these APIs rather than treating local admin/demo fixtures as authoritative. Seeded service/provider/product records remain explicitly marked as demo catalogue content. COD and demo checkout are not online payment processing. The admin SPA route guard is not authorization; Laravel role middleware remains authoritative.

## Existing frontend data and state

| Area | Current source and shape | Current persistence |
|---|---|---|
| Parts | Product API resources: string `id`/slug, `category_id`, name, brand, numeric price, stock, image URL, specifications, `featured`, `is_active`, `is_demo` | Laravel database; product/category demo seeds are marked `is_demo` |
| Categories | Product category API resource: `id`, slug, name, description, active state | Laravel database |
| Services | Demo seed rows in `service_categories` and `services`; API returns category, description, image, base/provider price, duration, locations, provider IDs, features, and `is_demo` | Laravel database |
| Providers | Approved/active public profiles include linked service categories, service prices, availability, ratings/review counts, approval state, and `is_demo`. Seeded profiles are explicitly sample content, not real businesses. | Laravel database |
| Car comparison | Car resources include brand/model/variant, nullable year and specs, exact/ranged values, price basis, source attribution and dates, assembly status, and `is_demo` | Laravel `cars` table; compare selection is transient frontend state |
| Cart | Backend cart resource: product snapshots, quantities, line totals, subtotal, delivery fee and currency | Authenticated account cart in Laravel; guest cart remains in browser storage and is validated/merged on sign-in |
| Orders | Order resource: reference, date/status, payment method/status, customer/delivery snapshots, totals, currency and item snapshots | Laravel database; status and totals are server-authoritative |
| Customer bookings | Laravel booking resource: reference, service/provider/customer snapshots, vehicle/schedule/address, price/currency, status, timezone, and timestamps | Laravel database; customer ownership and provider scoping are enforced server-side |
| Reviews | Review API resource: customer, product or booking/provider/service association, rating, title/body and moderation status | Laravel database; public endpoints expose approved reviews only |
| Notifications | Per-user notification resource with type/title/message/metadata/url/read state/timestamp | Laravel database; list, count and mutations are authenticated and owner-scoped |
| Admin | Paginated user/provider/product/car/category/service/order/booking/review APIs plus dashboard/settings | Laravel database; server-side admin role required |

`AdminDataContext` now loads and mutates API data. `CartContext` manages the authenticated server cart and a guest-cart merge; customer booking pages use backend APIs. `BookingContext` is not used as the authority for customer bookings. Never use frontend state as a substitute for server-side authorization or transactional rules.

## Recommended database entities

Implemented relational entities include the following. They use foreign keys, unique constraints/indexes, and immutable snapshots where history must survive catalog changes:

1. **users** — name, unique email, phone, password hash, role (`customer`, `provider`, `admin`), active status, and admin preferences.
2. **provider_profiles** — user foreign key, business profile, category, approval status, active status and service area.
3. **service_categories / services / provider_services** — service catalogue, base price and provider-specific prices/duration.
4. **provider_availability_slots / provider_unavailable_periods / bookings** — provider schedule, time zone, booking snapshots/status and cancellation data.
5. **product_categories / products** — product catalog with string identifiers, category relationship, price, stock, image URL, specifications, active/demo flags.
6. **cars** — public comparison catalog with brand/model/variant, optional year and specs, exact/ranged prices, ex-factory versus used-market asking basis, source attribution/check dates, assembly/import status, active state, and demo marker.
7. **carts / cart_items** — one authenticated account cart with product relationship and quantity.
8. **orders / order_items** — idempotent order creation, delivery/payment/fulfillment state, totals, and item snapshots.
9. **reviews** — customer, product or completed booking association, provider/service association, rating/content/moderation state.
10. **notifications** — Laravel database notifications, owned by a user, with read state and app navigation metadata.

Not implemented: payment provider records, media upload/storage, booking status audit history, or privileged-action audit logs. Add these only with explicit product and operational requirements.

For money, retain the current currency context (PKR is implied by the UI) explicitly in the API and database. Prefer integer minor units or a fixed-precision decimal; never use floating-point arithmetic for authoritative totals.

## API contract outline

Current API endpoints use `/api`, JSON `data` resources, field-keyed Laravel validation errors and pagination metadata. Main request/response fields follow:

| Area | Suggested endpoints | Key rules |
|---|---|---|
| Authentication | `POST /register`, `/login`, `/logout`; `GET /user`; `PUT/PATCH /user/profile` | Sanctum bearer tokens, server-side roles, hashed passwords; no password reset delivery |
| Product catalog | `GET /products`, `/products/{id}`, `/product-categories` | Active records public; admin catalog supports server-side create/update/deactivate |
| Car comparison | `GET /cars?search=...&brand=...&model=...&fuel_type=...&price_min=...&price_max=...`, `/cars/{id}`, `/cars/compare?ids[]=...` | Public database catalog; compare validates 2–4 distinct active IDs and returns stored specs with price provenance |
| Cart | `GET/DELETE /cart`; `POST /cart/items`; `PATCH/DELETE /cart/items/{product}`; `POST /cart/merge` | Customer-owned; validate product/stock; server computes totals |
| Checkout/orders | `POST /orders`; `GET /orders`, `/orders/{reference}`; `PATCH /orders/{reference}/cancel` | Requires customer delivery fields, `payment_method` (`cod` or `demo`), and idempotency key; server locks cart/products and calculates totals |
| Services/providers | `GET /service-categories`, `/services`, `/providers` and detail/availability endpoints; `/provider/*` portal endpoints | Public records are active/approved only; provider actions are scoped to signed-in provider; booking transitions are validated |
| Bookings | `POST/GET /bookings`; `GET /bookings/{reference}`; `PATCH /bookings/{reference}/cancel`; admin `GET/PATCH /admin/bookings` | Customer ownership; timezone/availability and provider assignment validation; admin write supports cancellation only |
| Reviews | Public `GET /products/{id}/reviews`, `/providers/{id}/reviews`, `/services/{id}/reviews`; customer `POST /reviews`; admin `/admin/reviews` | Eligible purchase/completed booking required; one review per eligible record; new submissions pending moderation |
| Notifications | `GET /notifications`, `/notifications/unread-count`; `PATCH /notifications/{id}/read`, `/notifications/read-all`; `DELETE /notifications/{id}` | Authenticated user can access only their own notifications |
| Admin | `/admin/dashboard`, `/admin/settings`, and paginated user/provider/product/car/category/service/order/booking/review resources | Every route protected by server-side `role:admin`; users cannot change roles; status changes validated |

Admin list endpoints accept bounded `per_page` and page parameters, with applicable search/status/category filters. API totals, stock, and state are authoritative.

## Authentication, authorization, and status policy

- Login/register/profile pages use the Laravel Sanctum API for authentication and basic profile updates. The forgot-password flow remains a UI-only page until a reset endpoint and delivery service are implemented.
- The React route guard uses the authenticated user's returned role to improve navigation. It is not an access-control boundary; protected API routes must enforce authorization on the server.
- Use server-side customer ownership checks for profile, cart, order, booking, and review data.
- Restrict provider actions to the authenticated provider profile and only its services/bookings. Provider self-service and admin provider approval actions are connected.
- Restrict every `/admin/*` API to an authenticated, authorized admin. Privileged-action audit-log persistence remains a production follow-up.
- Model order, booking, provider approval, and review visibility as explicit server-side state machines. Reject illegal transitions even when a client submits a forged status.
- Authentication endpoints are rate-limited and writes use Form Requests. Bearer tokens are used for this local academic setup; do not treat the SPA guard as authorization or return password hashes/private fields.

## Order and booking requirements

### Orders

- Implemented: account cart and validated guest-cart merge, server-priced checkout, row locks for cart/products, inventory updates, order/item snapshots, and per-customer idempotency.
- COD remains `payment_status: pending`; `demo` is not a real transaction. No card data or payment credentials are collected.
- Admin order transitions are `pending → confirmed → processing → shipped → delivered`, with cancellation permitted only from pending/confirmed/processing. Inventory is restored on cancellation; invalid transitions return validation errors.
- Product and service deletion uses deactivation when historical references exist. Images are URL-based; upload/storage is not implemented.

### Bookings

- Implemented: API resolves provider/service assignment, checks provider availability in `Asia/Karachi`, locks provider state during booking and availability mutations, and stores customer/provider/service/price/duration snapshots.
- Customer booking requests start `pending`; approved providers can accept/reject and progress accepted bookings. Customers cancel eligible pending bookings; admins may cancel through the admin endpoint. Status changes can generate database notifications.
- No rescheduling, automated provider response deadline, or separate booking audit-event table is implemented. Review privacy/retention rules before production.

## Frontend integration architecture

Feature modules use `src/api/client.js` for authenticated JSON requests and feature-owned API modules. Current product/cart/orders, car comparison, service/provider/bookings, reviews, notifications, authentication, and admin pages are API-backed. Car records distinguish sourced Pakistan market entries from fictional development examples; unknown values are left unavailable and every non-demo price requires source provenance and a check date. Service-provider discovery uses linked active services, allowing a provider to appear in more than one category. Demo providers are clearly labelled and do not claim to be real or verified businesses. For future extensions:

1. Keep feature API calls in feature-owned modules; avoid component-level `fetch`.
2. Maintain explicit response/resource mapping and field validation against Laravel requests.
3. Keep only the guest cart in browser storage; do not persist passwords, payment credentials, or checkout contact details.
4. Preserve route-level role checks for UX but continue enforcing authorization in Laravel.
5. Add API tests for every new role boundary, transactional invariant, and allowed state transition.
6. Add a real payment integration and secure callbacks only after selecting a provider and documented financial reconciliation policy.

## Suggested delivery sequence

1. Completed: Sanctum authentication and role middleware, service/provider/booking backend, and React integration.
2. Completed: commerce migrations, seeded product catalogue, server cart/checkout/orders, reviews/moderation, notifications, and admin APIs/UI.
3. Completed: additive migrations applied to the dedicated local `drive_assist` database; no reset command used.
4. Follow-up: verify MySQL locking behavior under concurrent requests and run full customer/provider/admin browser journeys with real local credentials.
5. Follow-up: decide on payment provider, email/password-reset delivery, product media storage, audit logging, retention, backups, monitoring and production deployment controls.

## Open decisions and limitations

- Amounts use explicit `PKR` in order/cart resources; product UI formats them as Rs.
- Product categories now use stable string IDs. Product and service categories are separate API concepts.
- Seeded provider/service/product records are demo content. Ratings appear only after customer review eligibility and moderation; demo availability comes from seeded schedules.
- Login, customer/provider registration, current-user restoration, logout, and basic profile updates use the Laravel API. Bearer tokens are stored in sessionStorage by default or localStorage when “Remember me” is selected; they remain JavaScript-accessible and are not an HttpOnly-cookie session.
- Admin data and mutations are backed by Laravel APIs, but the client does not call `/api/admin/access-check` before showing the UI; server middleware rejects unauthorized API access.
- Password recovery remains a UI-only flow with no matching backend endpoint.
- Checkout creates database orders with COD or demo payment status; no real payment is captured.
- Customer bookings and notifications persist in the configured development database, but seeded services/providers/products are demo records. Production still requires reviewed retention, cancellation/rescheduling, audit, payment, operational, and concurrency policies.
- Automated browser E2E and real MySQL concurrent-lock behavior have not been independently verified in this phase.
