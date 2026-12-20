# Drive Assist

Drive Assist is a university Software Engineering MVP for discovering automotive services, browsing spare parts, and comparing vehicles. The React frontend uses a Laravel API for authentication, catalog, cart/orders, bookings, reviews, notifications, and admin management. Car prices and specifications show their source and date where available; used-market amounts are asking prices, not confirmed transactions. Seeded provider profiles and the explicitly marked fictional comparison vehicles are development/demo data; there is no real payment processing or provider-confirmed appointment.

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
- `/parts` Backend-backed product catalog
- `/parts/:productId` Backend-backed product details
- `/cart` Guest cart or authenticated account cart
- `/checkout` Laravel-backed order creation (COD/demo payment only)
- `/my-orders` Authenticated order history
- `/my-orders/:orderId` Authenticated order details
- `/services` Backend-backed service directory
- `/services/:serviceId` Backend-backed service details
- `/providers` Public approved-provider directory (seeded profiles are demo content)
- `/providers/:providerId` Backend-backed provider profile
- `/book-service/:serviceId` Authenticated booking creation
- `/my-bookings` Authenticated booking history
- `/my-bookings/:bookingId` Authenticated booking details and cancellation
- `/compare` Public database-backed car comparison (demo records are explicitly identified)
- `/login` Laravel Sanctum-backed login (requires the local API)
- `/register` Laravel-backed customer and provider registration
- `/forgot-password` Password-reset UI (does not send email)
- `/profile` Authenticated profile, loaded and saved through the Laravel API
- `/admin` Admin dashboard overview (Laravel role authorization required)
- `/admin/users` Admin user management
- `/admin/providers` Provider approval and status controls
- `/admin/products` Product catalog management
- `/admin/categories` Product category management
- `/admin/cars` Car comparison catalog management
- `/admin/services` Service management
- `/admin/orders` Order management
- `/admin/bookings` Booking management
- `/admin/reviews` Review moderation
- `/admin/settings` Admin profile and notification preferences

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
    admin/        Admin layout, API-backed management pages, and controls
    bookings/     Booking form, history, and details
    cars/         Car catalog API, comparison experience, and specification utilities
    orders/       Order history and detail screens
    parts/        Catalog, product details, cart, and checkout
    services/     Service directory, provider listings, and profiles
  layouts/        Public and authentication layouts
  pages/          Homepage, account screens, and not-found page
  routes/         Route definitions
  utils/          Shared frontend validation
  styles/         Tailwind import and design system
  App.jsx
  main.jsx
```

Authentication uses the Laravel API at `http://127.0.0.1:8000/api` by default; override it with `VITE_API_BASE_URL` in the frontend environment. Login, customer/provider registration, current-user restoration, logout, and basic profile updates use Sanctum bearer tokens. The login “Remember me” option selects localStorage rather than sessionStorage; passwords and profile data are not persisted by the frontend. Password-reset email delivery is not implemented.

Seeded provider profiles and fictional comparison vehicles are clearly identified development/demo data; they are not real or verified businesses. The car comparison seed includes Pakistan-specific listings from PakWheels for Suzuki, Toyota, Honda, Hyundai, Changan, Haval, BYD, and MG, plus an official Kia Lucky Motor Corporation price-list entry. Price source-update dates are shown where published; otherwise the source is marked as undated and the date checked is shown. Ex-factory prices are not on-road prices, and used-car prices are asking prices rather than confirmed transactions. Some specification fields remain unavailable rather than inferred; the Kia entry is limited to the data on its official price list. Values are manually entered seed records, not scraped or synchronized; source terms/licensing have not been independently cleared for production reuse. No external car images are copied. Guest cart contents use browser localStorage, while authenticated cart, order, and booking data use the Laravel API. Checkout supports COD or a non-payment demo method; it does not process a real payment. A database booking for a demo provider does not imply a real-world appointment. Inter is loaded from Google Fonts; a system sans-serif fallback is used if it is unavailable.

Admin catalog and management actions use the Laravel API and require server-side admin authorization. Car comparison data is stored in the `cars` table with source provenance and price basis fields; admins must provide a source and check date for non-demo prices. Provider discovery filters across each provider's linked service categories; providers can manage their own services, pricing, and availability, while admins control approval and activation. Frontend route guards improve navigation but do not replace backend authorization.
