# Reading Log Application

## Overview

This is a full-stack reading log application built with React on the frontend and Express.js on the backend. The application allows users to track their reading habits, manage books, authors, categories, works, and reading sessions. It's designed to help users organize their reading library and monitor their reading progress.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight React Router alternative)
- **TanStack Query** for server state management and caching
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with CSS variables for theming
- **React Hook Form** with Zod resolvers for form validation

### Backend Architecture
- **Express.js** with TypeScript for the REST API server
- **Drizzle ORM** for database operations and schema management
- **Neon Serverless** PostgreSQL database connection
- RESTful API design with proper error handling and logging
- Session-based architecture preparation (middleware in place)

### Database Design
The application uses PostgreSQL with the following main entities:
- **Authors**: Store author information with flexible name components
- **Categories**: Categorize books and works
- **Books**: Individual book instances with publication details
- **Works**: Abstract works that can have multiple authors
- **Reading Sessions**: Track reading progress with timestamps and notes

## Key Components

### Data Models
- Authors with flexible name formatting (firstName, lastName, middleName, extra)
- Books linked to authors and categories with publication metadata
- Works supporting multiple authors through junction table
- Reading sessions with progress tracking and note-taking capabilities

### User Interface
- **Dashboard**: Overview with statistics and recent activity
- **Books Management**: CRUD operations for book library
- **Authors Management**: Author information management
- **Categories Management**: Book categorization system
- **Works Management**: Abstract work entries with multi-author support
- **Reading Sessions**: Progress tracking and session management
- **Reports**: Analytics and reading statistics

### API Structure
RESTful endpoints following conventional patterns:
- GET/POST/PUT/DELETE operations for all entities
- Search functionality for books
- Statistics endpoints for dashboard data
- Proper error handling with meaningful HTTP status codes

## Data Flow

1. **Client Requests**: Frontend makes HTTP requests to Express API endpoints
2. **Server Processing**: Express routes handle requests and interact with database via Drizzle ORM
3. **Database Operations**: PostgreSQL stores and retrieves data through Neon serverless connection
4. **Response Handling**: TanStack Query manages caching and state synchronization
5. **UI Updates**: React components re-render based on query state changes

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL database
- **Drizzle ORM**: Type-safe database operations with schema migrations

### UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Lucide React**: Icon library for consistent iconography
- **date-fns**: Date manipulation and formatting

### Development Tools
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Fast bundling for production builds
- **Vite**: Development server with hot module replacement

## Deployment Strategy

### Development Environment
- Replit-based development with hot reloading
- PostgreSQL module provisioned automatically
- Environment variables managed through Replit secrets

### Production Build
- **Frontend**: Vite builds optimized React bundle to `dist/public`
- **Backend**: ESBuild bundles server code to `dist/` directory
- **Database**: Drizzle migrations applied through `db:push` command

### Runtime Environment
- Node.js 20 runtime environment
- Express server serves both API endpoints and static frontend assets
- Environment variable `DATABASE_URL` required for database connection

## Changelog

```
Changelog:
- June 23, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```