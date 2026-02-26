# InnovatEPAM Portal

A full-stack innovation idea submission and evaluation platform built with Node.js, Express, React, and SQLite.

## Project Overview

The InnovatEPAM Portal enables employees to submit innovation ideas with file attachments, while administrators can review and evaluate submissions. The platform uses JWT-based authentication and file upload capabilities.

## Technology Stack

### Backend
- **Framework**: Express.js (Node.js)
- **Database**: SQLite3
- **Authentication**: JWT (jsonwebtoken)
- **File Handling**: Multer
- **Testing**: Jest
- **Security**: bcryptjs for password hashing

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router
- **Styling**: TailwindCSS
- **UI Components**: shadcn/ui
- **HTTP Client**: Axios

## Project Structure

```
innovat-epam-portal/
├── backend/                    # Express.js API
│   ├── src/
│   │   ├── config/            # Database and configuration
│   │   ├── controllers/       # Request handlers
│   │   ├── services/          # Business logic
│   │   ├── repositories/      # Data access layer
│   │   ├── middlewares/       # Auth, validation, error handling
│   │   ├── models/            # Database models
│   │   ├── routes/            # API routes
│   │   ├── utils/             # Utility functions
│   │   ├── migrations/        # Database initialization
│   │   ├── app.js             # Express app setup
│   │   └── server.js          # Server entry point
│   ├── tests/                 # Jest test suites
│   └── package.json
├── frontend/                   # React + Vite app
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   ├── pages/             # Page components
│   │   ├── routes/            # Router configuration
│   │   ├── services/          # API service layer
│   │   ├── context/           # React Context state
│   │   ├── styles/            # Global styles
│   │   ├── utils/             # Utility functions
│   │   ├── App.jsx            # Root component
│   │   └── main.jsx           # Entry point
│   ├── public/                # Static assets
│   ├── index.html             # HTML template
│   ├── vite.config.js         # Vite configuration
│   ├── tailwind.config.js     # TailwindCSS configuration
│   └── package.json
├── .eslintrc.json             # ESLint configuration
├── .prettierrc.json           # Prettier configuration
├── tsconfig.json              # TypeScript configuration (for IDE)
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory (copy from `.env.example`):
   ```bash
   cp ../.env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

## Running Both Backend and Frontend

Open two terminal windows and run:

**Terminal 1 (Backend)**:
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend)**:
```bash
cd frontend
npm run dev
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Log in and receive JWT token
- `POST /auth/logout` - Log out (invalidate session)

### Ideas
- `POST /ideas` - Submit a new idea (with optional file attachment)
- `GET /ideas` - List ideas (submitters see their own, admins see all)
- `GET /ideas/:id` - Get idea details
- `PATCH /ideas/:id/status` - Update idea status (admin only)

### File Uploads
- Files are attached to idea submissions
- Supported types: PDF, PNG, JPG, DOCX
- Maximum size: 5MB

## Testing

### Run Backend Tests:
```bash
cd backend
npm test
```

### Tests Included:
- Authentication (register, login, JWT validation)
- Idea submission and file validation
- Idea listing with role-based access
- Status workflow transitions

## Key Features

### Phase 1: Authentication (P1)
- ✅ User registration with email and password
- ✅ Login with JWT token issuance
- ✅ Logout with token invalidation
- ✅ Password hashing with bcryptjs

### Phase 2: Idea Submission (P1)
- ✅ Create and submit innovation ideas
- ✅ Required fields: title, description, category
- ✅ Optional file attachment (PDF, PNG, JPG, DOCX, max 5MB)
- ✅ Default status: "submitted"

### Phase 3: Idea Listing (P2)
- ✅ Submitters view only their own ideas
- ✅ Admins view all ideas
- ✅ Filter by status and search

### Phase 4: Evaluation Workflow (P2)
- ✅ Admins evaluate ideas by changing status
- ✅ Status transitions: submitted → under_review → accepted/rejected
- ✅ Admin comments on each evaluation decision

## Development Guidelines

### Code Style
- Use ESLint for linting: `npm run lint`
- Use Prettier for formatting: `npm run format`
- Code style: Single quotes, 2-space indentation, semicolons required

### Backend Error Handling
- All errors return JSON with status code and message
- Validation errors include detailed field-level information
- 401 for authentication failures
- 403 for authorization failures

### Frontend Best Practices
- Use React functional components with hooks
- Store global state in Context API
- Use React Router for navigation between pages
- Validate forms before API submission

## Deployment

### Build Frontend:
```bash
cd frontend
npm run build
```

### Build Backend:
Backend runs directly with `npm start`

For production deployment, consider:
- Using a process manager (PM2, systemd)
- Setting up a reverse proxy (Nginx, Apache)
- Using environment-specific configurations
- Setting up HTTPS with certificates

## Environment Variables

See `.env.example` for all available environment variables:
- `PORT` - Backend server port (default: 5000)
- `JWT_SECRET` - Secret key for JWT signing
- `DATABASE_URL` - SQLite database path
- `NODE_ENV` - Environment (development, production)
- `CORS_ORIGIN` - Frontend URL for CORS configuration

## Troubleshooting

### Backend won't start
- Check that port 5000 is not in use: `lsof -i :5000`
- Ensure `.env` file exists with required variables
- Check SQLite permissions in the data directory

### Frontend won't load
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check that backend is running at `http://localhost:5000`
- Ensure API proxy in `vite.config.js` is correct

### Database issues
- Delete `innovat-epam.db` to reset database
- Check database permissions
- Ensure SQLite3 is properly installed

## License

ISC

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Ensure all tests pass before submitting
4. Update documentation as needed

## Support

For issues or questions, please refer to the design documents in `/specs/1-full-stack-application/`
