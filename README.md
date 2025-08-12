# Notivue

A modern notification management system built with Next.js, tRPC, Better Auth, and Tailwind CSS.

## Features

- 🔐 **Authentication**: Secure authentication powered by Better Auth with email/password and social login support
- ⚡ **tRPC**: End-to-end typesafe APIs with automatic type inference
- 🎨 **Modern UI**: Beautiful, responsive components with Tailwind CSS and Radix UI
- 🌙 **Dark Mode**: Built-in theme switching with next-themes
- 📱 **Responsive**: Mobile-first design that works on all devices
- 🚀 **Performance**: Built on Next.js 15 with Turbopack for fast development

## Tech Stack

- **Framework**: Next.js 15
- **TypeScript**: Full type safety
- **Authentication**: Better Auth
- **Database**: PostgreSQL with Drizzle ORM
- **API**: tRPC for typesafe APIs
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Forms**: TanStack Form with Zod validation
- **State Management**: TanStack Query

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Package manager (npm, yarn, pnpm, or bun)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd notivue
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

CORS_ORIGIN=http://localhost:3000
BETTER_AUTH_SECRET=your-secret-key-here
BETTER_AUTH_URL=http://localhost:3000/api/auth

DATABASE_URL=your-postgresql-database-url
```

4. Set up the database:
```bash
npm run db:generate
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── login/            # Login page
│   ├── register/         # Register page
│   └── add/              # Add content page
├── components/            # React components
│   ├── ui/               # UI components (buttons, cards, etc.)
│   └── ...               # Feature components
├── db/                   # Database configuration
│   ├── schema/           # Database schema
│   └── migrations/       # Database migrations
├── lib/                  # Utility libraries
├── routers/              # tRPC routers
└── utils/                # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate database migrations
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations

## Authentication

The app uses Better Auth for authentication with support for:

- Email/password authentication
- Google OAuth (configurable)
- Session management
- Protected routes

## API Routes

- `/api/auth/*` - Authentication endpoints
- `/api/trpc/*` - tRPC API endpoints

## Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
