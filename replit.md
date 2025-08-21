# CVE Explorer Application

## Overview

This is a full-stack CVE (Common Vulnerabilities and Exposures) explorer application that allows users to search, filter, and analyze cybersecurity vulnerabilities. The application provides a comprehensive dashboard for browsing CVE records with advanced search capabilities, severity filtering, and operating system categorization. It integrates with the National Vulnerability Database (NVD) API to fetch real-time vulnerability data while maintaining local storage for performance and offline capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Built with shadcn/ui component library providing a comprehensive set of accessible, customizable components
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Type Safety**: Full TypeScript implementation with strict type checking

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API endpoints with structured error handling and request logging
- **Data Validation**: Zod schemas for runtime type validation and API contract enforcement
- **Development Setup**: Hot reload with Vite integration for seamless development experience
- **Storage Interface**: Abstracted storage layer supporting both in-memory and database implementations

### Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Database**: PostgreSQL with Neon serverless configuration
- **Migration System**: Drizzle Kit for database schema migrations and management
- **Fallback Storage**: In-memory storage implementation for development and testing environments
- **Data Modeling**: Comprehensive CVE record schema with support for CVSS metrics, affected products, and reference links

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session storage via connect-pg-simple
- **Security**: No explicit authentication system implemented in current codebase - appears to be designed for public CVE data access

### External Service Integrations
- **NVD API**: Integration with National Vulnerability Database REST API v2.0
- **Rate Limiting**: Built-in rate limiting to comply with NVD API usage policies (5 requests/30s without API key, 50 requests/30s with API key)
- **Data Transformation**: Custom service layer for transforming NVD API responses into application data models
- **CPE Parser**: Common Platform Enumeration parsing for extracting operating system and product information
- **Error Handling**: Robust error handling for API failures and rate limiting scenarios

## External Dependencies

### Core Technologies
- **Database**: PostgreSQL via Neon serverless platform
- **External APIs**: National Vulnerability Database (NVD) REST API v2.0
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **Development Tools**: Replit-specific plugins for development environment integration

### Key Libraries
- **Frontend**: React, TanStack Query, Wouter, shadcn/ui, Tailwind CSS, Radix UI primitives
- **Backend**: Express.js, Drizzle ORM, Zod validation
- **Utilities**: date-fns for date manipulation, class-variance-authority for component variants
- **Development**: TypeScript, ESLint configuration, PostCSS for CSS processing

### Infrastructure Services
- **Database Hosting**: Neon PostgreSQL serverless
- **Session Storage**: PostgreSQL-backed session management
- **API Integration**: NVD NIST vulnerability database
- **Development Platform**: Replit with custom plugins and error overlay systems