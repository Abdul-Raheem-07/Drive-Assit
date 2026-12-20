# Drive Assist

Drive Assist is a university Software Engineering MVP for discovering automotive services, browsing spare parts, and comparing vehicles. The React frontend includes the homepage, authentication/profile UI, sample parts store, service-booking demo, and a frontend-only admin dashboard. There is no connected backend, real authentication or authorization, order submission, payment processing, or provider-confirmed appointment.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL after the development server starts. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Stack

- React 19 and JavaScript
- Vite
- Tailwind CSS v4 through `@tailwindcss/vite`
- React Router DOM
- Lucide React

## Routes

- `/` Homepage
- `/parts` Sample parts catalog
- `/parts/:productId` Sample product details
- `/cart` Browser-persisted demo cart
- `/checkout` Frontend-only demo checkout
- `/my-orders` Sample order history
- `/my-orders/:orderId` Sample order details
- `/services` Sample service directory
- `/services/:serviceId` Sample service details
- `/providers` Fictional provider directory
- `/providers/:providerId` Sample provider profile
- `/book-service/:serviceId` Frontend-only demo booking flow
- `/my-bookings` Sample and locally saved demo bookings
- `/my-bookings/:bookingId` Demo booking details and local cancellation
- `/compare` Car comparison placeholder
- `/login` Laravel Sanctum-backed login (requires the local API)
- `/register` Laravel-backed customer and provider registration
- `/forgot-password` Password-reset UI (does not send email)
- `/profile` Authenticated profile, loaded and saved through the Laravel API
- `/admin` Admin dashboard overview (local demo data; no real authorization)
- `/admin/users` Demo user management
- `/admin/providers` Demo provider review and status controls
- `/admin/products` Demo product catalog management
- `/admin/categories` Demo product category management
- `/admin/services` Demo service management
- `/admin/orders` Demo order management
- `/admin/bookings` Demo booking management
- `/admin/reviews` Demo review moderation
- `/admin/settings` Local admin display and notification preferences

Unknown routes show a shared not-found page.

## Structure

```text
src/
  components/
    common/       Shared buttons, container, loader, section heading
    auth/         Reusable account form fields and feedback
    home/         Homepage service, product, and provider cards
    layout/       Navbar and footer
  context/        Shared cart and booking state
  data/           Sample products, categories, orders, services, providers, users, and reviews
  features/
    admin/        Admin layout, local demo state, management pages, and controls
    bookings/     Booking form, history, details, and local demo state
    orders/       Sample order history and detail screens
    parts/        Catalog, product details, cart, and checkout
    services/     Service directory, provider listings, and profiles
  layouts/        Public and authentication layouts
  pages/          Homepage, account screens, and not-found page
  routes/         Route definitions and remaining module placeholders
  utils/          Shared frontend validation
  styles/         Tailwind import and design system
  App.jsx
  main.jsx
```

Authentication uses the Laravel API at `http://127.0.0.1:8000/api` by default; override it with `VITE_API_BASE_URL` in the frontend environment. Login, customer/provider registration, current-user restoration, logout, and basic profile updates use Sanctum bearer tokens. The login “Remember me” option selects localStorage rather than sessionStorage; passwords and profile data are not persisted by the frontend. Password-reset email delivery is not implemented.

Product, service, provider, order, and booking content is sample data, with externally hosted Unsplash images. The demo cart stores only product IDs and quantities in browser localStorage. Demo bookings persist the service, provider, appointment, vehicle make/model, price, status, and reference; contact details, service address, vehicle registration, and notes are kept only in the current page session. Checkout never submits personal details, creates a real order, or processes payment. Booking requests and cancellations are local demonstrations and are not confirmed with a provider. Inter is loaded from Google Fonts; a system sans-serif fallback is used if it is unavailable.

The admin dashboard reuses the sample marketplace records and adds fictional user and review records. Admin routes have a frontend role guard, but CRUD, approval, status, moderation, and settings actions persist in browser localStorage as demo state only and do not call admin APIs. Backend authorization remains the security boundary; do not use the dashboard to manage real accounts or fulfillment.
