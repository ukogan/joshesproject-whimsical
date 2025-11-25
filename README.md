# Project Tracker

A project tracking web app for teams to manage and monitor their projects.

## Features

- Track projects with name, department, contacts, status, and progress summary
- Two views: sortable list and detail page
- Filter by department, contact, or status
- Change history tracking (who changed what, when)
- Stale project indicators (visual warnings when projects haven't been updated)
- CSV export
- Session-based authentication

## Tech Stack

- **Backend**: Node.js + Express + PostgreSQL
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Deployment**: Railway

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL database (or Docker)

### Setup

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Create a `.env` file in the `server/` directory:

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your database connection string.

3. Initialize the database:

```bash
npm run db:init
npm run db:seed
```

4. Start the dev server:

```bash
npm run dev
```

The app will be available at http://localhost:5173

### Default Credentials

- Username: `admin` / Password: `admin123`
- Username: `josh` / Password: `josh123`

## Deployment to Railway

1. Create a new Railway project:

```bash
railway login
railway init
```

2. Add PostgreSQL:

```bash
railway add  # Select PostgreSQL
```

3. Set environment variables:

```bash
railway variables set NODE_ENV=production
railway variables set SESSION_SECRET=$(openssl rand -hex 32)
```

4. Deploy:

```bash
railway up
railway domain  # Get public URL
```

5. Initialize the database:

```bash
railway run node server/scripts/init-db.js
railway run node server/scripts/seed-users.js
```

## Project Structure

```
joshesproject/
├── server/              # Express backend
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth middleware
│   ├── services/        # Business logic
│   └── scripts/         # DB init/seed scripts
├── frontend/            # React frontend
│   └── src/
│       ├── pages/       # Page components
│       ├── components/  # Reusable components
│       ├── hooks/       # React Query hooks
│       ├── services/    # API client
│       └── types/       # TypeScript types
├── railway.json         # Railway config
└── package.json         # Workspaces root
```

## API Endpoints

- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user
- `GET /api/projects` - List projects (with filters)
- `GET /api/projects/:id` - Get project detail
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `GET /api/projects/:id/history` - Get change history
- `GET /api/projects/export/csv` - Export as CSV
- `GET /api/projects/stale` - Get stale count
- `GET /api/users` - List users
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
