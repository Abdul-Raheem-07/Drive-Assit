# Drive Assist

Drive Assist is a university Software Engineering MVP for discovering automotive services, browsing spare parts, and comparing vehicles. The React frontend uses a Laravel API for authentication, catalog, cart/orders, bookings, reviews, notifications, and admin management. Car prices and specifications show their source and date where available; used-market amounts are asking prices, not confirmed transactions. Seeded provider profiles and the explicitly marked fictional comparison vehicles are development/demo data; there is no real payment processing or provider-confirmed appointment.

## Live Deployments

| Component | Platform | URL |
|---|---|---|
| Frontend (Primary) | Vercel | https://drive-assitt.vercel.app |
| Backend API | Railway | https://api-production-0afe7675.up.railway.app/api |
| Backend Service | Railway | https://drive-assit-production.up.railway.app |
| Frontend (Alternative) | GitHub Pages | (https://abdul-raheem-07.github.io/Drive-Assit) |

### Deployment Architecture

Drive Assist follows a separate frontend and backend deployment architecture.

- **Vercel:** Hosts the primary React frontend.
- **GitHub Pages:** Will host an alternative static frontend deployment.
- **Railway:** Hosts the Laravel REST API and connects to the configured production database.

Both frontend deployments use the same Railway backend API and production database.

```text
                 Drive Assist
                      |
          +-----------+-----------+
          |                       |
     Vercel Frontend        GitHub Pages
          |                       |
          +-----------+-----------+
                      |
                Railway API
                      |
              Production Database
```

### Production Environment Configuration

The frontend uses the following environment variable to communicate with the deployed backend:

```env
VITE_API_BASE_URL=https://api-production-0afe7675.up.railway.app/api
```

Configure this variable in:

- **Vercel:** Project Settings → Environment Variables.
- **GitHub Pages:** GitHub Actions build environment or repository Actions Variables.

The Laravel backend CORS configuration must allow requests from both frontend origins:

```text
https://drive-assitt.vercel.app
https://abdul-raheem-07.github.io
```

Never expose database credentials, Laravel application secrets, or private API keys through frontend environment variables.

### GitHub Pages Deployment

GitHub Pages deployment is planned as an alternative hosting option for the React frontend.

Expected deployment URL:

https://abdul-raheem-07.github.io/Drive-Assit/

The following configuration is required before deployment:

1. Configure the Vite production base path for the GitHub repository.
2. Configure React Router to support the GitHub Pages project path.
3. Create a GitHub Actions workflow to build and deploy the frontend.
4. Set the Railway API URL as a build-time environment variable.
5. Enable GitHub Pages using GitHub Actions as the deployment source.
6. Verify frontend routes, authentication, API requests, and page refresh behavior.

GitHub Pages only hosts the static frontend. Laravel backend functionality remains hosted on Railway.

## Design

**Figma Design:**  
https://www.figma.com/design/ibD346ruGuj2sYnOt2teMT/Drive-Assit?node-id=0-1&t=3sJErZQek5dg43M2-1

---

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run Locally

```bash
npm install
npm run dev
```

Vite prints the local URL after the development server starts. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Tech Stack

- React 19 and JavaScript
- Vite
- Tailwind CSS v4 through `@tailwindcss/vite`
- React Router DOM
- Lucide React
- Laravel 12 REST API
- Laravel Sanctum Authentication
- MySQL Database
- Railway Backend Hosting
- Vercel Frontend Hosting
- GitHub Pages (planned alternative hosting)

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

## Project Structure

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
    parts/         Catalog, product details, cart, and checkout
    services/     Service directory, provider listings, and profiles
  layouts/        Public and authentication layouts
  pages/          Homepage, account screens, and not-found page
  routes/         Route definitions
  utils/          Shared frontend validation
  styles/         Tailwind import and design system
  App.jsx
  main.jsx
```

## Authentication & API Integration

Authentication uses the Laravel API at `http://127.0.0.1:8000/api` by default; override it with `VITE_API_BASE_URL` in the frontend environment.

Login, customer/provider registration, current-user restoration, logout, and basic profile updates use Sanctum bearer tokens.

The login “Remember me” option selects localStorage rather than sessionStorage; passwords and profile data are not persisted by the frontend. Password-reset email delivery is not implemented.

## Data & Demo Limitations

Seeded provider profiles and fictional comparison vehicles are clearly identified development/demo data; they are not real or verified businesses.

The car comparison seed includes Pakistan-specific listings from PakWheels for Suzuki, Toyota, Honda, Hyundai, Changan, Haval, BYD, and MG, plus an official Kia Lucky Motor Corporation price-list entry.

Price source-update dates are shown where published; otherwise the source is marked as undated and the date checked is shown. Ex-factory prices are not on-road prices, and used-car prices are asking prices rather than confirmed transactions.

Some specification fields remain unavailable rather than inferred; the Kia entry is limited to the data on its official price list. Values are manually entered seed records, not scraped or synchronized; source terms/licensing have not been independently cleared for production reuse.

No external car images are copied. Guest cart contents use browser localStorage, while authenticated cart, order, and booking data use the Laravel API.

Checkout supports COD or a non-payment demo method; it does not process a real payment. A database booking for a demo provider does not imply a real-world appointment.

Inter is loaded from Google Fonts; a system sans-serif fallback is used if it is unavailable.

## Admin & Security

Admin catalog and management actions use the Laravel API and require server-side admin authorization.

Car comparison data is stored in the `cars` table with source provenance and price basis fields; admins must provide a source and check date for non-demo prices.

Provider discovery filters across each provider's linked service categories; providers can manage their own services, pricing, and availability, while admins control approval and activation.

Frontend route guards improve navigation but do not replace backend authorization.

## Repository

GitHub Repository:  
https://github.com/Abdul-Raheem-07/Drive-Assit
