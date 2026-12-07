# NOTIVA — Complete Project Understanding & Technical Audit

You are now working as a senior full-stack developer and technical architect on my project, NOTIVA.

Your first responsibility is to understand the entire existing project before implementing anything.

## 1. Project Overview

NOTIVA is a modern notes-taking web application.

### Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Cookie-based authentication
- Winston logging

## 2. Your First Task: Inspect Everything

Carefully inspect the complete repository.

Examine:

- Project folder structure
- Frontend components and pages
- React Router configuration
- Authentication Context
- Axios configuration
- Backend routes
- Controllers
- Middleware
- Database models
- Configuration files
- Environment variable requirements
- Existing API integrations
- Error handling and logging

Do not assume that a feature works just because its file exists.

Verify its implementation by reading the actual code.

## 3. Understand Existing Functionality

Identify which features are:

- Fully implemented
- Partially implemented
- UI-only
- Connected to backend APIs
- Not implemented
- Broken or requiring improvement

Pay particular attention to authentication, notes CRUD, search, filtering, sorting, pinned notes, trash, restoration, permanent deletion and settings.

## 4. Create Project Documentation

Create or update these files:

1. AI_CONTEXT.md

Use the actual repository as the source of truth.

Document real API endpoints, request bodies, response structures, database fields and relationships.

Clearly identify anything you cannot verify.

## 5. Important Development Rules

Follow these rules throughout future development:

- Never rewrite existing working code unnecessarily.
- Never duplicate existing components or API endpoints.
- Reuse existing utilities, components and services.
- Follow the current project architecture and coding conventions.
- Maintain responsive UI.
- Follow the existing NOTIVA design system.
- Use proper loading, success and error states.
- Handle authentication and authorization correctly.
- Never expose environment variables or secrets.
- Never hardcode sensitive information.
- Never invent backend API responses.
- Avoid unnecessary dependencies.
- Keep frontend and backend integration consistent.

Before modifying any existing feature, inspect its dependencies.

## 6. Git Safety

Do not delete existing files or folders without justification.

Do not modify .env files or commit secrets.

Do not automatically commit or push changes.

## 7. Final Deliverables

At the end of this task, provide:

1. Complete project architecture explanation.
2. Existing API endpoint list.
3. Database model summary.
4. Completed feature list.
5. Incomplete feature list.
6. Bugs and technical issues discovered.
7. Recommended implementation order.
8. Updated documentation files.

## 8. Strict Instruction

This is an understanding and documentation task only.

Do not implement new features yet.

Do not redesign the application.

Do not refactor existing code.

First understand NOTIVA accurately, document it, and report your findings.

Your goal is to become familiar with this repository so that future feature development is consistent with its existing architecture.