# Beach Time Backend API

This is the backend API server for the Beach Time application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

Or start the production server:
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Avisos (Notices)
- `GET /api/avisos` - Get all avisos
- `POST /api/avisos` - Create new aviso (admin only)
- `DELETE /api/avisos/:id` - Delete aviso (admin only)

### Agendamentos (Bookings)
- `GET /api/quadras` - Get all courts
- `GET /api/horarios-config` - Get schedule and pricing configuration
- `GET /api/disponibilidade` - Check availability for specific date and courts
- `POST /api/agendamentos` - Create new booking (authenticated users)
- `GET /api/agendamentos` - Get user bookings (authenticated users)
- `DELETE /api/agendamentos/:id` - Cancel booking (authenticated users)

### Health Check
- `GET /api/health` - Server health check

## Default Admin User

- Email: `admin@beachtime.com`
- Password: `password`

## CORS Configuration

The server is configured to accept requests from:
- `http://localhost:5173` (Vue.js dev server)
- `http://127.0.0.1:5173`

## Environment Variables

Create a `.env` file with:
```
PORT=5000
JWT_SECRET=your-secret-key
NODE_ENV=development
```
