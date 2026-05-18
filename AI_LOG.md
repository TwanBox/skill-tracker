# AI Usage Log

  

## Overview

This document tracks where I used Claude AI to build the Skill Tracker application and where I made critical decisions or deviated from AI suggestions.

  

## Project Setup

  

### Initial Structure

-  **AI Used**: Asked Claude to guide me through creating the Django + React project structure from scratch

-  **AI Suggested**: Using deprecated ES5 target and node moduleResolution

-  **My Deviation**: Updated to ES2015 and "bundler" based on the deprecation warnings. AI's initial config was from an older Create React App template, but I recognized these needed updating for modern TypeScript.

  

## Backend Development

  

### Django Models (`tracker/models.py`)

-  **AI Used**: Generated initial model structure with Employee, Skill, and Assessment models

-  **My Review**: The structure is clean and appropriate. The `related_name='assessments'` on ForeignKeys is good practice for reverse lookups in GraphQL.

-  **Observation**: AI correctly used `choices=[(i, i) for i in range(1, 6)]` to enforce the 1-5 score constraint at the model level.

  

### GraphQL Schema (`tracker/schema.py`)

-  **AI Used**: Generated basic Graphene schema with queries and mutations

-   The initial schema didn't explicitly declare `score = graphene.Int()` in AssessmentType, which caused GraphQL to serialize scores as strings like "A_1" instead of integers.

-  I added explicit `score = graphene.Int()` field override to force proper integer serialization

-  **Why This Happened**: Django's IntegerField with choices has display values that Graphene was trying to serialize. AI's initial code worked structurally but had this serialization edge case.

  

### Settings & Configuration

-  **AI Used**: Generated CORS and Graphene configuration

-  **My Decision**: Used `CORS_ALLOW_ALL_ORIGINS = True` - I understand this is development-only and would need to be restricted in production to the actual frontend domain.

-  **Note**: AI correctly suggested `csrf_exempt` on the GraphQL view, which is standard for API endpoints.

  

### Sample Data Generation

-  **AI Used**: Generated `populate_data.py` management command

-  **My Observation**: The random score generation (1-5) and date distribution (last 30 days) creates realistic test data. Creating 1-3 assessments per employee-skill pair gives good coverage for testing averages.

  

## Frontend Development

  

### React Architecture

-  **AI Used**: Generated React component structure with TypeScript interfaces

-  **My Review**: Everything in a single App.tsx component is appropriate for this scope. The interfaces correctly match the GraphQL schema.

-  **Trade-off Understood**: Using raw axios instead of a GraphQL client like Apollo is simpler for a small project, though Apollo would add caching and better error handling at scale.

  

### Data Fetching & Calculation

-  **AI Used**: Initial `calculateAverage` function structure

-  **Critical Observation**: The averaging happens client-side by filtering all assessments in memory. This is inefficient at scale but perfectly fine for a mini project and keeps the GraphQL schema simple.

-  **Alternative I Considered**: Could aggregate on the backend with Django's `Avg()` annotation, but that would require a more complex schema with a custom resolver.

  

### Styling

-  **AI Used**: Generated CSS structure with gradient header and matrix layout

-  **My Tweaks**: The sticky employee column (`position: sticky`) is a nice UX touch for horizontal scrolling. The red highlighting with warning emoji for scores < 3 is clear and accessible.

  

### TypeScript Issues

-  **AI's Initial Response**: Older Create React App template

-  **My Fixes**:

- Added `react-app-env.d.ts` for CSS module declarations

- Updated TypeScript target and moduleResolution

-  **Learning**: AI templates can be slightly outdated; I need to recognize and fix deprecation warnings.

  

## Key Technical Decisions

  

### Why This Stack Works

-  **Django + GraphQL**: Familiar Python ecosystem with flexible data fetching

-  **SQLite**: Zero configuration, perfect for a mini project

-  **Single-endpoint GraphQL**: Client fetches all data at once, simple and predictable

  

### Trade-offs Made

-  **No authentication**: Assignment explicitly stated "no auth needed"

-  **No tests**: Assignment stated "no tests needed" - focused on working code

-  **Client-side calculations**: Traded backend complexity for frontend simplicity

-  **No pagination**: Dataset is small enough to fetch all at once

-  **Single React component**: Maximizes readability over reusability for code review

  

## What I Would Do With More Time

  

### Backend Improvements

1.  **Database indexes**: Add indexes on Assessment foreign keys for query performance

2.  **GraphQL optimizations**: Implement DataLoader to prevent N+1 queries when fetching related data

3.  **Backend aggregation**: Move average calculation to a GraphQL field resolver using Django's `Avg()` annotation

4.  **Input validation**: Add proper error handling and validation in mutations

5.  **API tests**: Create pytest tests for GraphQL queries and mutations

  

### Frontend Improvements

1.  **Loading states**: Add skeleton loaders while data fetches

2.  **Error boundaries**: Implement React error boundaries for graceful error handling

3.  **Optimistic updates**: Update UI immediately when adding assessments, then confirm with backend

4.  **Assessment history**: Click a cell to see individual assessment history

5.  **Edit/Delete**: Add ability to modify or remove existing assessments

6.  **Better TypeScript**: Extract interfaces to a separate types file

7.  **Component splitting**: Break App.tsx into Matrix, AssessmentForm, and EmployeeRow components

8.  **React Testing Library**: Add component tests

  

### UX Enhancements

1.  **Toast notifications**: Replace browser alerts with elegant toast messages

2.  **Form validation**: Real-time validation with helpful error messages

3.  **Score trends**: Show sparkline graphs of score changes over time

4.  **Color gradient**: Use red→yellow→green gradient instead of just red highlighting

5.  **Export functionality**: Download matrix as CSV or PDF

6.  **Filtering**: Filter by date range, score threshold, or employee/skill

  

### Production Readiness

1.  **Environment variables**: Move API URL to environment config

2.  **CORS**: Restrict to specific frontend domain

3.  **Docker**: Create docker-compose setup for easy deployment

4.  **CI/CD**: GitHub Actions for automated testing and deployment

5.  **Monitoring**: Add error tracking (Sentry) and analytics

  

## Reflection

  

### Where AI Helped Most

1.  **Boilerplate generation**: Django project setup, React scaffolding

2.  **Initial implementations**: GraphQL schema, React components

3.  **Debugging guidance**: Systematic approach to finding the score serialization bug

4.  **Best practices**: Reminders about CORS, CSRF, and proper Django structure

  

### Where I Was Critical

1.  **TypeScript configuration**: Recognized and fixed deprecated settings

2.  **Bug diagnosis**: Identified the score serialization issue by examining the actual GraphQL response

3.  **Architectural simplicity**: Resisted over-engineering with state management or GraphQL clients

4.  **Trade-off awareness**: Understood when to use simple solutions vs. scalable patterns

  

### Key Learnings

1.  **Graphene edge cases**: Django model choices need explicit GraphQL type declarations

2.  **Modern TypeScript**: Keep up with deprecations and use bundler-appropriate settings

3.  **Debugging methodology**: Always check the actual network response, not just the UI

4.  **Scope discipline**: For a mini project, simplicity and readability trump enterprise patterns

  

  
### Robustness fixes

  

-  **Uniqueness constraints.** Added `unique=True` to `Employee.name` and `Skill.name`. The app silently accepted duplicate names before.

-  **Database-level score check.** Switched `Assessment.score` to `PositiveSmallIntegerField` with `MinValueValidator(1)/MaxValueValidator(5)`, plus a `CheckConstraint` so raw SQL inserts can't bypass it. The previous `choices=[(i, i) for i in range(1, 6)]` was enforced only at the Django form/validator layer, not at the DB.

-  **Mutation input validation.**  `addAssessment` now explicitly checks the score range and that the referenced employee/skill exist, raising GraphQL errors instead of letting `Employee.DoesNotExist` bubble up as a 500.

-  **GraphQL error handling on the client.** All requests go through a small `graphql()` helper that inspects `response.data.errors` — a GraphQL server returns HTTP 200 on validation failures, and the original code silently treated those as success.

-  **No more `alert()`.** Replaced both `alert()` calls with a dismissable banner driven by component state (`banner-success` / `banner-error`). Also added a loading state and a `disabled` state on the submit button while a mutation is in flight.

-  **`useMemo` for averages.** The original `calculateAverage` filtered the full assessments list on every cell render — O(E × S × A). Replaced with a single pass that builds a `Map` keyed by `${employeeId}-${skillId}`, recomputed only when `assessments` changes.

-  **Empty-select handling.**  `onChange={(e) => setSelectedEmployee(Number(e.target.value))}` set state to `0` when the user picked the placeholder option, because `Number("") === 0`. Replaced with a helper that sets `''` on empty so the state actually matches its declared `number | ''` type.

-  **`todayISO()` instead of `new Date().toISOString().split('T')[0]`.** The old version uses UTC, which gives the wrong "today" near midnight in non-UTC timezones. Small thing but it would surface as a confusing default.

  
