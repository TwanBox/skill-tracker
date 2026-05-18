# Skill Tracker

  

app for tracking employee skill assessments with a visual matrix interface.

  

## Tech Stack

  

-  **Backend**: Django 6.0 + GraphQL (Graphene)

-  **Frontend**: React 19 + TypeScript

-  **Database**: SQLite

  

## Features

  

✅ Employee and Skill models with Assessment tracking (1-5 score scale)

✅ GraphQL API with query to fetch all data and mutation to add assessments

✅ Matrix view showing employees (rows) × skills (columns) with average scores

✅ Visual highlighting of cells with average score < 3

✅ Form to add new assessments

✅ Sample data populated for testing

 

## Setup Instructions

  

### Prerequisites

- Python 3.8+

- Node.js 14+

- npm

  

### Backend Setup

  

```bash

# Navigate to backend directory

cd  backend

  

# Create and activate virtual environment

python3  -m  venv  venv

source  venv/bin/activate  # On Windows: venv\Scripts\activate

  

# Install dependencies

pip  install  -r  requirements.txt

  

# Run migrations

python  manage.py  migrate

  

# Populate sample data

python  manage.py  populate_data

  

# Start the development server

python  manage.py  runserver

```

  

The GraphQL endpoint will be available at `http://localhost:8000/graphql/`

  

### Frontend Setup

  

```bash

# Open a new terminal and navigate to frontend directory

cd  frontend

  

# Install dependencies

npm  install

  

# Start the development server

npm  start

```

  

The application will open at `http://localhost:3000`.

  

The frontend reads the GraphQL endpoint from `REACT_APP_API_URL` (see `frontend/.env`). It falls back to `http://localhost:8000/graphql/` if unset.

  

## Usage

  

### Viewing the Skills Matrix

- The main page displays a matrix with employees in rows and skills in columns

- Each cell shows the average score for that employee-skill combination

- Cells with an average below 3 are highlighted in red with a ⚠️ warning icon

- Cells with no data show "—"

  

### Adding an Assessment

1. Use the form at the bottom of the page

2. Select an employee, skill, score (1-5), and date

3. Click "Add Assessment"

4. The matrix updates automatically

  

### Sample Data

The database comes pre-populated with:

- 4 employees: Alice Johnson, Bob Smith, Charlie Davis, Diana Wilson

- 5 skills: Python, JavaScript, React, Django, GraphQL

- ~40 assessments with varying scores and dates

  

## GraphQL API

  

### Query Example

```graphql

query {

allEmployees {

id

name

}

allSkills {

id

name

}

allAssessments {

id

employee {

id

name

}

skill {

id

name

}

score

date

}

}

```

  

### Mutation Example

```graphql

mutation {

addAssessment(

employeeId: 1,

skillId: 2,

score: 4,

date: "2026-05-17"

) {

assessment {

id

score

}

}

}

```

  

You can test these at `http://localhost:8000/graphql/` using the GraphiQL interface.

  

## What I Didn't Get To (and Why)

  

Given the "mini" scope and focus on core functionality:

  

### Intentionally Skipped

-  **Authentication/Authorization**: Not required per assignment brief

-  **Tests**: Assignment stated "no tests needed"

-  **Deployment setup**: SQLite and local development only

-  **Advanced filtering**: Simple "show all" approach keeps the backend schema minimal

-  **Edit/Delete assessments**: Add-only functionality meets the core requirement

  

### Would Add With More Time

See AI_LOG.md for detailed breakdown, but key additions would be:

- Backend: DataLoader for N+1 prevention, aggregation at the database level, proper error handling

- Frontend: Loading states, optimistic updates, component splitting, React Testing Library

- UX: Toast notifications, score trend visualization, CSV export

- Production: Docker setup, environment variables, CI/CD pipeline

  

## Design Decisions

  

### Data Model

-  **Simple three-table schema**: Employee, Skill, Assessment

-  **Score as `PositiveSmallIntegerField` with validators + `CheckConstraint`**: 1–5 enforced at both the model and database level

-  **`unique=True` on `Employee.name` and `Skill.name`**: prevents accidental duplicates

-  **Date field on Assessment**: Allows tracking skill development over time

  

### GraphQL Schema

-  **Single query endpoint**: Returns all data, frontend handles filtering/averaging

-  **Trade-off**: Less efficient for large datasets, but simpler to reason about and debug

-  **Explicit score type**: `score = graphene.Int()` on AssessmentType — defensive against Graphene's handling of integer-`choices` fields

-  **`select_related('employee', 'skill')`** on the assessments resolver to avoid N+1 queries

-  **Mutation validates** that score is 1–5 and that employee/skill exist before insert; errors surface in the GraphQL `errors` array

  

### Frontend Architecture

-  **Single component**: Everything in App.tsx for easy code review

-  **Trade-off**: Less reusable, but maximizes readability for a mini project

-  **No state management library**: useState is sufficient for this scale

-  **Axios over Apollo**: Simpler setup, demonstrates GraphQL understanding without heavy dependencies

-  **Variables, not interpolation**: mutations are sent with a parameterized query and a `variables` object — never string-interpolated

-  **`useMemo` for averages**: a single pass over assessments builds a lookup map, so cell rendering is O(1)

  

### Styling

-  **Plain CSS**: No preprocessors or CSS-in-JS to keep dependencies minimal

-  **Gradient theme**: Visual polish without complexity

-  **Responsive grid**: Works on mobile and desktop

-  **Sticky employee column**: Improves UX when scrolling horizontally

  



  

## Discussion Points

  

Some questions I anticipate discussing:

  

1.  **Data Model**: Why average in the frontend vs. backend aggregation?

2.  **GraphQL Design**: When would you add pagination? Filtering? DataLoaders?

3.  **Component Structure**: At what point would you split this into smaller components?

4.  **Error Handling**: How would you handle GraphQL errors vs. network errors?

5.  **Scalability**: What breaks first with 100 employees and 50 skills?

6.  **AI Usage**: Where did AI help most? Where was human judgment critical?

  

