# Portfolio Website

## Overview

This is a personal portfolio website for Jordan Williams, a creative developer. The application features a modern, clean interface showcasing projects, activity feeds, and professional work. Built as a full-stack web application with a React frontend and Express backend, it provides an engaging way to display creative work and professional achievements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Animations**: Framer Motion for smooth interactions and transitions
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the stack
- **API Design**: RESTful endpoints following conventional patterns
- **Data Storage**: In-memory storage with interface-based design for easy database migration
- **Validation**: Zod schemas for runtime type checking and data validation
- **Development**: Hot reload with Vite integration for seamless development experience

### Data Layer
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Schema**: Centralized schema definitions in shared directory for consistent types
- **Migration**: Drizzle Kit for database schema management and migrations
- **Current Storage**: Memory-based storage with sample data for development
- **Database Ready**: Full PostgreSQL configuration prepared for production deployment

### Key Features
- **Portfolio Showcase**: Displays featured projects with categories, descriptions, and metadata
- **Activity Feed**: Timeline of recent work, writing, and professional activities
- **Activity Heatmap**: GitHub-style contribution visualization showing work frequency
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Type Safety**: End-to-end TypeScript coverage from database to UI components

### Development Patterns
- **Monorepo Structure**: Organized into client, server, and shared directories
- **Shared Types**: Common schemas and types shared between frontend and backend
- **Component Architecture**: Modular, reusable UI components with consistent styling
- **Error Handling**: Comprehensive error boundaries and API error management
- **Code Quality**: ESLint, TypeScript strict mode, and consistent formatting

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon database driver for PostgreSQL connections
- **drizzle-orm**: Type-safe ORM for database operations with PostgreSQL dialect
- **@tanstack/react-query**: Server state management and data fetching
- **wouter**: Lightweight routing library for React applications
- **framer-motion**: Animation library for smooth UI transitions

### UI and Styling
- **@radix-ui/**: Complete suite of accessible UI primitives (dialog, dropdown, etc.)
- **tailwindcss**: Utility-first CSS framework for rapid styling
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Modern icon library with consistent design

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking and enhanced developer experience
- **drizzle-kit**: Database schema management and migration tools
- **zod**: Runtime type validation and schema definition
- **@replit/vite-plugin-runtime-error-modal**: Development error handling for Replit environment

### Form and Data Handling
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Integration between react-hook-form and validation libraries
- **date-fns**: Date manipulation and formatting utilities
- **embla-carousel-react**: Touch-friendly carousel component

### Server Dependencies
- **express**: Web application framework for Node.js
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **nanoid**: URL-safe unique string ID generator