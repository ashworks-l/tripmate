
# TripMate

TripMate is a responsive travel-planning application that helps people organize trips and the activities associated with each trip in one place.

## Purpose and Target Users

TripMate is designed for individuals who want a simple way to plan and manage their travel. Users can create an account, keep their trips organized by destination and dates, and manage the activities planned for each trip.

## Live Application

[Open TripMate](https://tripmate-inft.vercel.app)

## Main Features

- User registration and sign-in.
- Authenticated dashboard to view personal trips.
- Create, view, edit, and delete trips.
- Create, view, edit, and delete activities associated with a trip.
- User-specific data access: users can only access and manage their own trips and activities.
- Responsive layouts for desktop, tablet, and mobile.
- Form validation and feedback for loading, error, and empty states.

## Technology Stack

- Next.js App Router
- React
- TypeScript
- Auth.js v5 for authentication
- Prisma ORM
- Neon PostgreSQL
- Tailwind CSS
- Zod for validation
- bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js (use a version supported by the installed Next.js release).
- npm.
- A Neon PostgreSQL database.

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/ashworks-l/tripmate.git
cd tripmate
npm install
```

Create a local environment file named `.env` in the project root and configure the required secrets and database connection strings:

```env
AUTH_SECRET="your-auth-secret"
DATABASE_URL="your-neon-pooled-connection-string"
DATABASE_URL_UNPOOLED="your-neon-direct-connection-string"
```

Use your own values; do not commit secrets or production credentials. Generate an Auth.js secret with a secure random generator. The unpooled database URL can be used by Prisma tooling; the application connects using `DATABASE_URL`.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Authentication and Testing

TripMate uses Auth.js v5 with email and password registration/sign-in. Create an account through the registration page, sign in, and open the dashboard to test the application.

Suggested test flow:

1. Register a new account and sign in.
2. Create a trip with a destination and travel dates.
3. Open the trip and add an activity.
4. Edit the trip and activity.
5. Delete the activity and trip.
6. Sign out and sign back in to verify that your saved data remains available to your account.

No shared demo credentials are provided. Use an account you create yourself.

## API Route Handlers

The application uses Next.js Route Handlers for authentication, registration, and data mutations. Read operations for dashboard and detail views are performed by authenticated server components through Prisma.

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/[...nextauth]` | GET, POST | Auth.js authentication handlers |
| `/api/register` | POST | Register a user |
| `/api/trips` | POST | Create a trip |
| `/api/trips/[id]` | PATCH, DELETE | Update or delete a trip |
| `/api/trips/[id]/activities` | POST | Create an activity for a trip |
| `/api/trips/[id]/activities/[activityId]` | PATCH, DELETE | Update or delete an activity |

Client-side forms and actions call the relevant API handlers. The handlers validate the session and verify ownership before changing user data.

## Quality Checks

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Check formatting:

```bash
npx prettier . --check
```

## Deployment

The production application is deployed on Vercel:

[https://tripmate-inft.vercel.app](https://tripmate-inft.vercel.app)

To deploy your own instance, import the GitHub repository into Vercel, configure the required environment variables for Auth.js and Neon PostgreSQL in the project settings, and deploy. Ensure the database is reachable by the deployed application and that the production authentication secret is configured.

## Lighthouse Mobile Audit

| Category | Score |
| --- | ---: |
| Performance | 100 |
| Accessibility | 95 |
| Best Practices | 100 |
| SEO | 100 |

Performance, Best Practices, and SEO were the strongest categories, each scoring 100. Accessibility was the lowest category at 95 and remains an opportunity for further improvement.

## Known Issues and Future Improvements

No known blocking issues are currently identified. Potential future improvements include expanding accessibility testing, adding richer destination information, and providing additional trip-planning features.

## Developer

- Ashley Lujan
