# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MermaidMagic is a full-stack web application providing an interactive Mermaid diagram editor with AI assistance. It features real-time preview, AI-powered diagram generation from natural language, and database persistence.

## Development Commands

```bash
# Start development server (runs both client and server)
npm run dev

# Build for production
npm run build

# Run production server
npm start

# Type checking
npm run check

# Push database schema changes
npm run db:push
```

## Architecture

### Frontend Stack
- React 18 + TypeScript + Vite
- Monaco Editor for code editing with custom Mermaid syntax support
- Mermaid.js for diagram rendering
- Zustand for state management
- TanStack Query for data fetching
- Tailwind CSS + shadcn/ui components

### Backend Stack
- Express.js server with TypeScript (tsx)
- PostgreSQL database via Neon serverless
- Drizzle ORM for database operations
- OpenAI API integration (o3-mini model)

## Key File Locations

- **Editor Components**: `client/src/components/editor/`
  - `monaco-editor.tsx`: Main code editor with Mermaid language support
  - `preview.tsx`: Real-time Mermaid diagram renderer
  - `ai-assistant.tsx`: AI integration for diagram generation
  
- **API Routes**: `server/routes.ts`
  - Diagram CRUD operations
  - AI assistance endpoint
  
- **Database Schema**: `shared/schema.ts`
  - Simple diagrams table with id, title, content, lastModified

## Environment Variables Required

```bash
DATABASE_URL=    # PostgreSQL connection string
OPENAI_API_KEY=  # OpenAI API key for AI features
NODE_ENV=        # development or production
```

## API Endpoints

- `GET /api/diagrams` - List all diagrams
- `GET /api/diagrams/:id` - Get specific diagram
- `POST /api/diagrams` - Create new diagram
- `PUT /api/diagrams/:id` - Update diagram
- `DELETE /api/diagrams/:id` - Delete diagram
- `POST /api/ai/assist` - Generate diagram from prompt

## Working with Monaco Editor

The Monaco Editor implementation includes:
- Custom Mermaid language tokenizer in `client/src/lib/mermaid-language.ts`
- Proper web worker setup for performance
- Theme integration with dark/light mode support

When modifying editor functionality:
1. Check `monaco-editor.tsx` for the main implementation
2. Language definitions are in `lib/mermaid-language.ts`
3. Worker configuration is handled in the component setup

## UI Components

The project uses shadcn/ui components located in `client/src/components/ui/`. When adding new UI:
1. Check existing components first
2. Follow the established pattern using Radix UI primitives
3. Maintain consistent styling with Tailwind classes

## Database Operations

All database operations go through:
- `server/db.ts` - Connection setup
- `server/storage.ts` - CRUD operations
- Use Drizzle ORM patterns for new queries

## AI Integration

The AI assistant uses OpenAI's API with the o3-mini model. When working with AI features:
- Check `server/routes.ts` for the `/api/ai/assist` endpoint
- Frontend integration is in `client/src/components/editor/ai-assistant.tsx`
- Ensure proper error handling for API failures

## Common Issues and Solutions

1. **Monaco Editor not loading**: Check worker setup in `monaco-editor.tsx`
2. **Database connection failures**: Verify DATABASE_URL is set correctly
3. **AI features not working**: Confirm OPENAI_API_KEY is valid
4. **Build issues**: Run `npm run check` to catch TypeScript errors

## Performance Considerations

- Monaco Editor uses web workers - avoid blocking the main thread
- Mermaid rendering can be expensive - debounce updates
- Use React Query's caching for API responses
- Implement proper error boundaries for graceful failures