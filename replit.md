# Overview

HelpChain is a full-stack social help coordination platform where people in need can post requests for help, and volunteers/donors can browse and respond to these requests. The platform connects help seekers with helpers through an intuitive web interface that emphasizes trust, verification, and meaningful community connections.

The application features user authentication, help request management, real-time messaging, admin moderation, and a comprehensive review system. It's designed with a friendly yet professional interface inspired by Duolingo's approachability, LinkedIn's professionalism, and Airbnb's simplicity.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React and TypeScript using Vite as the build tool. The UI leverages shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. The application uses Wouter for client-side routing and TanStack Query for server state management.

**Key Design Decisions:**
- **Component-based architecture**: Modular React components promote reusability and maintainability
- **TypeScript**: Provides type safety across the entire frontend codebase
- **shadcn/ui**: Offers pre-built, customizable components that maintain design consistency
- **Client-side routing**: Wouter provides lightweight routing without the complexity of React Router

## Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API design pattern. The application uses a single-file route handler that manages all API endpoints, WebSocket connections for real-time messaging, and integrates with Replit's authentication system.

**Key Design Decisions:**
- **Express.js**: Lightweight and flexible web framework suitable for rapid development
- **RESTful API**: Standard HTTP methods and status codes for predictable API behavior
- **WebSocket integration**: Enables real-time messaging between users
- **Middleware-based architecture**: Request logging, authentication, and error handling through Express middleware

## Database Design
The application uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema includes tables for users, help requests, messages, reviews, help offers, and session management required by Replit Auth.

**Key Design Decisions:**
- **PostgreSQL**: Robust relational database with excellent support for complex queries
- **Drizzle ORM**: Type-safe database operations with excellent TypeScript integration
- **UUID primary keys**: Provides better security and distribution characteristics
- **Normalized schema**: Separate tables for different entities to maintain data integrity

## Authentication & Authorization
The platform integrates with Replit's OpenID Connect authentication system, providing secure user authentication with session management. User roles include regular users and administrators, with role-based access control implemented at the API level.

**Key Design Decisions:**
- **Replit Auth integration**: Leverages existing authentication infrastructure
- **Session-based authentication**: Secure session management with PostgreSQL session store
- **Role-based access control**: Admin users have additional privileges for content moderation
- **Protected routes**: Client-side route protection with server-side verification

## Real-time Features
WebSocket connections enable real-time messaging between help seekers and potential helpers. The messaging system supports text messages and maintains conversation history in the database.

**Key Design Decisions:**
- **WebSocket for real-time communication**: Enables instant messaging capabilities
- **Persistent message storage**: All conversations are stored in the database for reference
- **Connection management**: Proper WebSocket lifecycle management for stable connections

## UI/UX Design System
The interface uses a carefully crafted design system with custom CSS variables for consistent theming. The color palette emphasizes trust and helpfulness with green primary colors, and the typography combines Open Sans for readability with Poppins for headings.

**Key Design Decisions:**
- **CSS custom properties**: Enables consistent theming and easy customization
- **Responsive design**: Mobile-first approach with Tailwind CSS utilities
- **Accessibility**: Radix UI primitives ensure keyboard navigation and screen reader support
- **Custom color palette**: Carefully chosen colors that convey trust and approachability

# External Dependencies

## Authentication Service
- **Replit Auth**: OpenID Connect authentication provider
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver optimized for edge environments
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect
- **drizzle-kit**: Database migration and introspection tools

## Frontend Libraries
- **React**: Component-based UI framework
- **@tanstack/react-query**: Server state management and caching
- **Wouter**: Lightweight client-side routing
- **@radix-ui/***: Headless UI component primitives
- **react-hook-form**: Form state management with validation
- **@hookform/resolvers**: Form validation resolvers

## Styling & UI
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **class-variance-authority**: Component variant management
- **clsx & tailwind-merge**: Conditional class name utilities

## Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development

## Utilities
- **zod**: Runtime type validation and schema parsing
- **bcrypt**: Password hashing (for potential future use)
- **ws**: WebSocket library for real-time communication
- **nanoid**: URL-safe unique ID generation