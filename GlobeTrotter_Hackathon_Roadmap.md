# GlobeTrotter --- Hackathon Implementation Roadmap

**Purpose:** This document freezes the technical direction for the
GlobeTrotter hackathon so the team can work in parallel without changing
the architecture, database model, or API contracts midway through
development.

**Primary stack**

-   Frontend: Next.js + React + TypeScript
-   UI: Tailwind CSS + shadcn/ui
-   Backend: FastAPI + Python
-   Validation: Pydantic
-   ORM: SQLAlchemy 2.x
-   Migrations: Alembic
-   Database: PostgreSQL hosted on Supabase
-   Authentication: Supabase Auth
-   File storage: Supabase Storage
-   Charts: Recharts
-   Drag/reordering: dnd-kit
-   Version control: GitHub
-   Frontend deployment: Vercel
-   Backend deployment: Render/Railway or another fast Python host

------------------------------------------------------------------------

## 1. Product Goal

GlobeTrotter is a personalized travel-planning platform for creating,
organizing, visualizing, budgeting, and sharing multi-city trips.

The core demo should allow a user to:

1.  Register/login.
2.  Create a trip.
3.  Select one or more cities/stops.
4.  Add activities or other itinerary sections.
5.  Assign dates, times, and estimated costs.
6.  Reorder the trip.
7.  View the itinerary day-by-day.
8.  See the total and category-wise budget.
9.  View the trip on a calendar/timeline.
10. Share the itinerary through a public read-only link.

Community and admin functionality are secondary and should only consume
time after the core travel-planning flow is stable.

------------------------------------------------------------------------

# 2. Hackathon Scope Strategy

The supplied problem statement contains 12 screens and a large feature
set. An 8-hour implementation cannot safely make every feature equally
deep.

## P0 --- Must Work

-   Login / registration
-   Dashboard / landing page
-   Create trip
-   My trips
-   City search
-   Activity search
-   Itinerary builder
-   Itinerary view
-   Budget calculation
-   Calendar/timeline
-   Public/shared itinerary

## P1 --- Should Work

-   User profile
-   Filters/sorting/grouping
-   Community
-   Saved/favorite destinations
-   Basic personalized recommendations

## P2 --- Optional

-   Admin dashboard
-   Advanced analytics
-   Advanced social sharing
-   Rich recommendation engine
-   Extra profile preferences

### Golden rule

Do not spend the first half of the hackathon polishing secondary screens
while the core trip creation flow is incomplete.

------------------------------------------------------------------------

# 3. Final System Architecture

``` text
                              GlobeTrotter
                                   |
              +--------------------+--------------------+
              |                                         |
       Next.js Frontend                            FastAPI Backend
       React + TypeScript                          Python + Pydantic
       Tailwind + shadcn/ui                       SQLAlchemy + Alembic
              |                                         |
              | HTTPS / REST JSON                       |
              +--------------------->--------------------+
                                                        |
                              +-------------------------+----------------------+
                              |                         |                      |
                         PostgreSQL                 Supabase Auth        Supabase Storage
                         (Supabase)                  JWT / Users          Images/Files
                              |
                    Relational Travel Data
```

## Request flow

``` text
Browser
   |
   | HTTPS
   v
Next.js
   |
   | Bearer JWT + JSON
   v
FastAPI
   |
   +--> Authentication / authorization
   |
   +--> Pydantic validation
   |
   +--> Service/business logic
   |
   +--> SQLAlchemy
   |
   v
Supabase PostgreSQL
```

## Important architecture rule

The normal application-data path is:

**Next.js -\> FastAPI -\> SQLAlchemy -\> PostgreSQL**

Do not let every frontend feature directly query the database.

Supabase Auth and Supabase Storage can be used directly where
appropriate because they are infrastructure services.

------------------------------------------------------------------------

# 4. Authentication Architecture

Use Supabase Auth instead of implementing password authentication
ourselves during the hackathon.

``` text
Next.js
   |
   | email + password
   v
Supabase Auth
   |
   | JWT
   v
Next.js
   |
   | Authorization: Bearer <JWT>
   v
FastAPI
   |
   | verify token
   v
request.user_id
```

FastAPI should use the authenticated user's ID for all user-owned
operations.

Never trust a `user_id` sent by the frontend when the authenticated
identity is already available from the JWT.

------------------------------------------------------------------------

# 5. Database Design

## 5.1 Core entity relationship

``` text
auth.users
    |
    | 1:1
    v
profiles
    |
    | 1:N
    v
trips
    |
    +------------------+
    |                  |
    | 1:N              | 1:N
    v                  v
trip_stops        trip_expenses
    |
    | N:1
    v
cities
    |
    | 1:N
    v
activities
    |
    |
trip_stops
    |
    | 1:N
    v
itinerary_items
    |
    | N:1
    v
activities

trips
    |
    +--> trip_shares
    |
    +--> community_posts
```

------------------------------------------------------------------------

# 6. Final PostgreSQL Schema

The following schema is the baseline contract. Do not rename these
tables/columns casually once frontend development has started.

## 6.1 `profiles`

Stores application-specific user information.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| full_name | VARCHAR(120) | NOT NULL |
| email | VARCHAR(255) | NOT NULL |
| phone | VARCHAR(30) | NULL |
| city | VARCHAR(100) | NULL |
| country | VARCHAR(100) | NULL |
| avatar_url | TEXT | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

`profiles.id` should correspond to the Supabase Auth user ID.

------------------------------------------------------------------------

## 6.2 `cities`

Master data for searchable destinations.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| name | VARCHAR(120) | NOT NULL |
| country | VARCHAR(120) | NOT NULL |
| region | VARCHAR(120) | NULL |
| description | TEXT | NULL |
| image_url | TEXT | NULL |
| cost_index | NUMERIC(5,2) | NULL |
| popularity_score | NUMERIC(5,2) | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Indexes:

-   `name`
-   `country`
-   `region`
-   optionally full-text/trigram search on `name`

------------------------------------------------------------------------

## 6.3 `activities`

Activities available in a city.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| city_id | UUID | FK -> cities.id |
| name | VARCHAR(160) | NOT NULL |
| description | TEXT | NULL |
| category | VARCHAR(80) | NOT NULL |
| image_url | TEXT | NULL |
| duration_minutes | INTEGER | NULL |
| estimated_cost | NUMERIC(12,2) | NOT NULL DEFAULT 0 |
| popularity_score | NUMERIC(5,2) | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Relationship:

``` text
cities 1 ---- N activities
```

Example categories:

-   Sightseeing
-   Food
-   Adventure
-   Culture
-   Shopping
-   Nature
-   Entertainment
-   Relaxation

------------------------------------------------------------------------

## 6.4 `trips`

Top-level travel plans.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| user_id | UUID | FK -> profiles.id |
| name | VARCHAR(160) | NOT NULL |
| description | TEXT | NULL |
| cover_image_url | TEXT | NULL |
| start_date | DATE | NOT NULL |
| end_date | DATE | NOT NULL |
| status | VARCHAR(30) | NOT NULL |
| is_public | BOOLEAN | NOT NULL DEFAULT FALSE |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

Suggested statuses:

-   `draft`
-   `upcoming`
-   `ongoing`
-   `completed`

------------------------------------------------------------------------

## 6.5 `trip_stops`

Represents cities/stops inside a trip.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| trip_id | UUID | FK -> trips.id |
| city_id | UUID | FK -> cities.id |
| arrival_date | DATE | NOT NULL |
| departure_date | DATE | NOT NULL |
| order_index | INTEGER | NOT NULL |
| budget | NUMERIC(12,2) | NOT NULL DEFAULT 0 |
| notes | TEXT | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Important:

`order_index` controls the order of cities in a multi-city trip.

Example:

``` text
1 -> Ahmedabad
2 -> Mumbai
3 -> Goa
4 -> Bengaluru
```

------------------------------------------------------------------------

## 6.6 `itinerary_items`

Represents an activity/event/transport/hotel/other item scheduled within
a stop.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| trip_stop_id | UUID | FK -> trip_stops.id |
| activity_id | UUID | FK -> activities.id, NULL |
| item_type | VARCHAR(40) | NOT NULL |
| title | VARCHAR(180) | NOT NULL |
| description | TEXT | NULL |
| date | DATE | NOT NULL |
| start_time | TIME | NULL |
| end_time | TIME | NULL |
| estimated_cost | NUMERIC(12,2) | NOT NULL DEFAULT 0 |
| notes | TEXT | NULL |
| order_index | INTEGER | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

`activity_id` is nullable because an itinerary item can also be manually
created.

Suggested `item_type` values:

-   `activity`
-   `transport`
-   `hotel`
-   `meal`
-   `other`

This table is the main source for:

-   itinerary view
-   day-wise timeline
-   calendar
-   activity cost
-   trip flow

------------------------------------------------------------------------

## 6.7 `trip_expenses`

Additional trip expenses.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| trip_id | UUID | FK -> trips.id |
| category | VARCHAR(50) | NOT NULL |
| description | VARCHAR(200) | NULL |
| amount | NUMERIC(12,2) | NOT NULL |
| expense_date | DATE | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Suggested categories:

-   transport
-   accommodation
-   food
-   activities
-   shopping
-   other

The budget endpoint should aggregate itinerary costs and explicit
expenses.

------------------------------------------------------------------------

## 6.8 `trip_shares`

Public/shareable itinerary links.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| trip_id | UUID | FK -> trips.id |
| share_token | VARCHAR(100) | UNIQUE NOT NULL |
| is_active | BOOLEAN | NOT NULL DEFAULT TRUE |
| created_at | TIMESTAMPTZ | NOT NULL |

Public URL concept:

``` text
/shared/{share_token}
```

The public endpoint must expose only read-only information intended for
sharing.

------------------------------------------------------------------------

## 6.9 `community_posts`

Community experiences related to trips.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| user_id | UUID | FK -> profiles.id |
| trip_id | UUID | FK -> trips.id, NULL |
| title | VARCHAR(180) | NOT NULL |
| content | TEXT | NOT NULL |
| image_url | TEXT | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

------------------------------------------------------------------------

## 6.10 Optional `favorites`

Only implement if time permits.

| Column | Type | Constraints |
| --- | --- | --- |
| id | UUID | PK |
| user_id | UUID | FK -> profiles.id |
| city_id | UUID | FK -> cities.id, NULL |
| activity_id | UUID | FK -> activities.id, NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

Add a constraint so a favorite points to either a city or an activity.

------------------------------------------------------------------------

# 7. Relationships

``` text
profiles
  1
  |
  N
trips
  1
  |
  N
trip_stops
  N
  |
  1
cities
  1
  |
  N
activities

trip_stops
  1
  |
  N
itinerary_items

trips
  1
  |
  N
trip_expenses

trips
  1
  |
  N
trip_shares

profiles
  1
  |
  N
community_posts
```

------------------------------------------------------------------------

# 8. Database Rules

## Required

-   Use UUID primary keys.
-   Use foreign keys.
-   Use `created_at` and `updated_at` where appropriate.
-   Add indexes for common search/filter columns.
-   Use numeric/decimal values for money.
-   Never store money as floating-point values.
-   Use migrations through Alembic.
-   Use cascading deletes carefully.
-   Enforce ownership in the backend.

## Ownership rule

A user can only modify:

-   their own profile
-   their own trips
-   stops belonging to their trips
-   itinerary items belonging to their trips
-   expenses belonging to their trips
-   their own community posts

------------------------------------------------------------------------

# 9. FastAPI Project Structure

``` text
backend/
├── app/
│   ├── main.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   │
│   ├── db/
│   │   ├── database.py
│   │   └── models/
│   │       ├── profile.py
│   │       ├── city.py
│   │       ├── activity.py
│   │       ├── trip.py
│   │       ├── trip_stop.py
│   │       ├── itinerary_item.py
│   │       ├── expense.py
│   │       ├── share.py
│   │       └── community.py
│   │
│   ├── schemas/
│   │   ├── profile.py
│   │   ├── city.py
│   │   ├── activity.py
│   │   ├── trip.py
│   │   ├── trip_stop.py
│   │   ├── itinerary.py
│   │   ├── expense.py
│   │   └── community.py
│   │
│   ├── routers/
│   │   ├── profile.py
│   │   ├── trips.py
│   │   ├── cities.py
│   │   ├── activities.py
│   │   ├── itinerary.py
│   │   ├── budget.py
│   │   ├── sharing.py
│   │   └── community.py
│   │
│   └── services/
│       ├── trip_service.py
│       ├── itinerary_service.py
│       ├── budget_service.py
│       └── recommendation_service.py
│
├── alembic/
├── requirements.txt
└── .env
```

------------------------------------------------------------------------

# 10. API Contract

Base URL:

``` text
/api/v1
```

All protected endpoints require:

``` text
Authorization: Bearer <supabase_access_token>
```

------------------------------------------------------------------------

## 10.1 Profile

### GET `/profiles/me`

Returns the authenticated user's profile.

### PATCH `/profiles/me`

Updates profile information.

------------------------------------------------------------------------

# 11. Trips API

### POST `/trips`

Create a trip.

Request:

``` json
{
  "name": "Goa Adventure",
  "description": "A 5-day Goa trip",
  "start_date": "2026-09-10",
  "end_date": "2026-09-14"
}
```

### GET `/trips`

Returns the current user's trips.

Supported query parameters:

``` text
status
search
sort_by
sort_order
```

### GET `/trips/{trip_id}`

Returns trip details including stops.

### PATCH `/trips/{trip_id}`

Updates trip information.

### DELETE `/trips/{trip_id}`

Deletes the trip.

------------------------------------------------------------------------

# 12. City API

### GET `/cities`

Search/filter cities.

Query parameters:

``` text
search
country
region
sort_by
limit
offset
```

Example:

``` text
GET /cities?search=Paris
```

### GET `/cities/{city_id}`

Returns city details.

### GET `/cities/{city_id}/activities`

Returns activities available in the city.

------------------------------------------------------------------------

# 13. Activity API

### GET `/activities`

Search activities.

Query parameters:

``` text
search
city_id
category
min_cost
max_cost
max_duration
sort_by
```

### GET `/activities/{activity_id}`

Returns activity details.

------------------------------------------------------------------------

# 14. Trip Stops API

### POST `/trips/{trip_id}/stops`

Add a city to a trip.

Request:

``` json
{
  "city_id": "uuid",
  "arrival_date": "2026-09-10",
  "departure_date": "2026-09-12",
  "order_index": 1,
  "budget": 15000
}
```

### PATCH `/stops/{stop_id}`

Update stop information.

### DELETE `/stops/{stop_id}`

Remove a stop.

### PATCH `/trips/{trip_id}/stops/reorder`

Reorder stops.

Request:

``` json
{
  "stop_ids": [
    "uuid-3",
    "uuid-1",
    "uuid-2"
  ]
}
```

------------------------------------------------------------------------

# 15. Itinerary API

### GET `/trips/{trip_id}/itinerary`

Returns the complete itinerary grouped by date/city.

### POST `/stops/{stop_id}/itinerary-items`

Add an itinerary item.

Request:

``` json
{
  "activity_id": "uuid",
  "item_type": "activity",
  "title": "Eiffel Tower",
  "description": "Visit the Eiffel Tower",
  "date": "2026-09-10",
  "start_time": "10:00",
  "end_time": "12:00",
  "estimated_cost": 2500,
  "order_index": 1
}
```

### PATCH `/itinerary-items/{item_id}`

Update an itinerary item.

### DELETE `/itinerary-items/{item_id}`

Delete an itinerary item.

### PATCH `/trips/{trip_id}/itinerary/reorder`

Reorder items.

------------------------------------------------------------------------

# 16. Budget API

### GET `/trips/{trip_id}/budget`

Returns:

``` json
{
  "total": 72500,
  "transport": 20000,
  "accommodation": 30000,
  "food": 10000,
  "activities": 8500,
  "other": 4000,
  "average_per_day": 10357,
  "days": 7
}
```

The backend should calculate this from database data rather than
trusting totals sent by the frontend.

------------------------------------------------------------------------

# 17. Calendar API

### GET `/trips/{trip_id}/calendar`

Returns itinerary items organized by date.

Example:

``` json
{
  "2026-09-10": [],
  "2026-09-11": [],
  "2026-09-12": []
}
```

The frontend uses this response for the calendar/timeline screen.

------------------------------------------------------------------------

# 18. Sharing API

### POST `/trips/{trip_id}/share`

Creates or activates a public share link.

Response:

``` json
{
  "share_token": "abc123xyz"
}
```

### GET `/shared/{share_token}`

Public read-only endpoint.

No authentication required.

It must not expose private user information.

------------------------------------------------------------------------

# 19. Community API

### GET `/community/posts`

Query parameters:

``` text
search
category
sort_by
limit
offset
```

### POST `/community/posts`

Create a community post.

### GET `/community/posts/{post_id}`

Get a post.

### PATCH `/community/posts/{post_id}`

Edit own post.

### DELETE `/community/posts/{post_id}`

Delete own post.

------------------------------------------------------------------------

# 20. Recommendation Logic

Do not build an expensive AI system initially.

A simple personalized recommendation system is enough.

User preferences can be represented as:

``` text
Budget
Trip duration
Preferred categories
Destination region
Cost tolerance
```

Basic score:

``` text
recommendation_score =
    category_match_score
    + popularity_score
    + destination_match_score
    - cost_penalty
```

For the hackathon, deterministic recommendations are acceptable and
safer than depending on an external LLM/API.

If the core system is complete, an AI recommendation layer can be added
later.

------------------------------------------------------------------------

# 21. Mockup-to-Implementation Mapping

The following mapping is based on the supplied GlobeTrotter mockup and
problem statement.

## Screen 1 --- Login Screen

Mockup elements:

-   Username/email
-   Password
-   Login button

Implementation:

``` text
/login
```

Backend:

``` text
Supabase Auth
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 2 --- Registration Screen

Mockup elements:

-   Username
-   Password
-   Photo
-   First name
-   Last name
-   Email
-   Phone
-   City
-   Country
-   Additional information

Implementation:

``` text
/signup
```

Create:

``` text
Supabase Auth user
+
profiles row
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 3 --- Main Landing / Dashboard

Mockup elements:

-   GlobalTrotter branding
-   Banner
-   Search
-   Group/filter/sort
-   Plan a trip
-   Top regional selections
-   Previous trips

Implementation:

``` text
/dashboard
```

Backend data:

``` text
GET /trips
GET /cities
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 4 --- Create New Trip

Mockup elements:

-   Trip name
-   Place
-   Start date
-   End date
-   Suggestions
-   Add another section

Implementation:

``` text
/trips/new
```

Flow:

``` text
Create trip
   ↓
Select city
   ↓
Select dates
   ↓
Create trip_stops
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 5 --- Build Itinerary

Mockup shows sections containing:

-   Section information
-   Date range
-   Budget
-   Travel/hotel/activity-type information

Implementation:

``` text
/trips/[trip_id]/build
```

Database:

``` text
trip_stops
itinerary_items
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 6 --- User Trip Listing

Mockup elements:

-   Ongoing
-   Upcoming
-   Completed
-   Search
-   Group/filter/sort
-   Trip summaries

Implementation:

``` text
/trips
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 7 --- User Profile

Mockup elements:

-   User image
-   User details
-   Edit options
-   Preplanned trips
-   Previous trips

Implementation:

``` text
/profile
```

Backend:

``` text
GET /profiles/me
PATCH /profiles/me
GET /trips
```

Priority: **P1**

------------------------------------------------------------------------

## Screen 8 --- Activity / City Search

Mockup elements:

-   Search
-   Group
-   Filter
-   Sort
-   Activity cards/details
-   Example: Paragliding

Implementation:

``` text
/explore/cities
/explore/activities
```

Backend:

``` text
GET /cities
GET /activities
GET /cities/{city_id}/activities
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 9 --- Itinerary View + Budget

Mockup elements:

-   Selected-place itinerary
-   Day 1
-   Day 2
-   Physical activity
-   Expense

Implementation:

``` text
/trips/[trip_id]
/trips/[trip_id]/budget
```

Backend:

``` text
GET /trips/{trip_id}/itinerary
GET /trips/{trip_id}/budget
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 10 --- Community

Mockup elements:

-   Community posts
-   User experiences
-   Search
-   Group
-   Filter
-   Sort

Implementation:

``` text
/community
```

Backend:

``` text
GET /community/posts
POST /community/posts
```

Priority: **P1**

------------------------------------------------------------------------

## Screen 11 --- Calendar View

Mockup:

-   Calendar view
-   Filtering/grouping/sorting controls

Implementation:

``` text
/trips/[trip_id]/calendar
```

Backend:

``` text
GET /trips/{trip_id}/calendar
```

Priority: **P0**

------------------------------------------------------------------------

## Screen 12 --- Admin Panel

Mockup elements:

-   Manage users
-   Popular cities
-   Popular activities
-   User trends
-   Analytics

Implementation:

``` text
/admin
```

Potential backend endpoints:

``` text
GET /admin/users
GET /admin/analytics
GET /admin/popular-cities
GET /admin/popular-activities
```

Priority: **P2**

Only implement after the core product is stable.

------------------------------------------------------------------------

# 22. Frontend Route Map

``` text
/
├── login
├── signup
│
├── dashboard
│
├── trips
│   ├── new
│   └── [trip_id]
│       ├── build
│       ├── budget
│       └── calendar
│
├── explore
│   ├── cities
│   └── activities
│
├── community
│
├── profile
│
├── shared
│   └── [share_token]
│
└── admin
```

------------------------------------------------------------------------

# 23. Frontend Component Groups

``` text
components/
├── ui/
├── layout/
├── auth/
├── dashboard/
├── trips/
├── itinerary/
├── cities/
├── activities/
├── budget/
├── calendar/
├── community/
├── profile/
└── admin/
```

Reusable components should include:

-   SearchBar
-   FilterBar
-   SortDropdown
-   TripCard
-   CityCard
-   ActivityCard
-   DateRangePicker
-   BudgetSummary
-   BudgetChart
-   ItineraryDay
-   ItineraryItem
-   CalendarView
-   EmptyState
-   LoadingState
-   ErrorState
-   Modal
-   ConfirmationDialog

------------------------------------------------------------------------

# 24. Team Task Allocation

## Backend Lead --- FastAPI / Database

Responsibilities:

-   [ ] Initialize FastAPI
-   [ ] Configure PostgreSQL
-   [ ] Configure SQLAlchemy
-   [ ] Configure Alembic
-   [ ] Create models
-   [ ] Create migrations
-   [ ] Authentication/JWT verification
-   [ ] Trip APIs
-   [ ] Stop APIs
-   [ ] Itinerary APIs
-   [ ] Budget API
-   [ ] Sharing API
-   [ ] Seed city/activity data

------------------------------------------------------------------------

## Frontend Developer 1 --- Core Trip Flow

Responsibilities:

-   [ ] Login/signup UI
-   [ ] Dashboard
-   [ ] Create Trip
-   [ ] My Trips
-   [ ] Trip details
-   [ ] API integration

------------------------------------------------------------------------

## Frontend Developer 2 --- Itinerary / Calendar

Responsibilities:

-   [ ] Itinerary builder
-   [ ] Add/edit activities
-   [ ] Reordering
-   [ ] Day-wise itinerary
-   [ ] Calendar
-   [ ] Timeline

------------------------------------------------------------------------

## Frontend Developer 3 --- Exploration / UI

Responsibilities:

-   [ ] City search
-   [ ] Activity search
-   [ ] Filters
-   [ ] Sorting
-   [ ] Profile
-   [ ] Community
-   [ ] Responsive polish

If there are only 3 developers, combine Frontend Developer 2 and 3 and
reduce the community scope.

------------------------------------------------------------------------

# 25. Git Workflow

``` text
main
  |
  └── develop
       |
       ├── feature/auth
       ├── feature/trips
       ├── feature/itinerary
       ├── feature/explore
       ├── feature/calendar
       ├── feature/budget
       └── feature/community
```

Rules:

1.  Do not directly push to `main`.
2.  Each feature should be isolated.
3.  Pull/rebase before merging when practical.
4.  Commit frequently.
5.  Do not rewrite another developer's files unnecessarily.
6.  Keep API contracts stable.
7.  Merge small working features instead of huge unfinished branches.

------------------------------------------------------------------------

# 26. 8-Hour Hackathon Roadmap

## Phase 0 --- 0:00--0:30

Architecture freeze.

-   [ ] Create GitHub repository
-   [ ] Create Supabase project
-   [ ] Create FastAPI project
-   [ ] Create Next.js project
-   [ ] Configure environment variables
-   [ ] Confirm database schema
-   [ ] Confirm API contract
-   [ ] Assign owners

------------------------------------------------------------------------

## Phase 1 --- 0:30--1:30

Database + foundation.

Backend:

-   [ ] SQLAlchemy models
-   [ ] Alembic migration
-   [ ] PostgreSQL connection
-   [ ] Seed cities
-   [ ] Seed activities

Frontend:

-   [ ] Layout
-   [ ] Navigation
-   [ ] Theme
-   [ ] Base UI components
-   [ ] API client

------------------------------------------------------------------------

## Phase 2 --- 1:30--3:00

Authentication + Trip CRUD.

-   [ ] Signup
-   [ ] Login
-   [ ] JWT verification
-   [ ] Dashboard
-   [ ] Create trip
-   [ ] My trips
-   [ ] Trip details

At the end of this phase:

**A user must be able to log in and create a trip.**

------------------------------------------------------------------------

## Phase 3 --- 3:00--4:30

Core itinerary.

-   [ ] Search cities
-   [ ] Add stop
-   [ ] Set stop dates
-   [ ] Search activities
-   [ ] Add itinerary item
-   [ ] Edit item
-   [ ] Delete item
-   [ ] Reorder stops
-   [ ] Reorder activities

At the end:

**A user must be able to build a complete multi-city trip.**

------------------------------------------------------------------------

## Phase 4 --- 4:30--5:30

Visualization + budget.

-   [ ] Itinerary view
-   [ ] Day-wise grouping
-   [ ] Calendar
-   [ ] Budget aggregation
-   [ ] Budget chart
-   [ ] Average daily cost

At the end:

**The trip should be understandable visually and financially.**

------------------------------------------------------------------------

## Phase 5 --- 5:30--6:15

Sharing + personalization.

-   [ ] Public share token
-   [ ] Public itinerary page
-   [ ] Basic recommendations
-   [ ] Recommended cities/activities based on category/cost

------------------------------------------------------------------------

## Phase 6 --- 6:15--7:15

Polish.

-   [ ] Responsive layout
-   [ ] Loading states
-   [ ] Error states
-   [ ] Empty states
-   [ ] Form validation
-   [ ] Better cards
-   [ ] Better navigation
-   [ ] Fix obvious UI bugs

------------------------------------------------------------------------

## Phase 7 --- 7:15--8:00

Final integration and demo.

-   [ ] Test signup
-   [ ] Test login
-   [ ] Test trip creation
-   [ ] Test city addition
-   [ ] Test activity addition
-   [ ] Test budget
-   [ ] Test calendar
-   [ ] Test public share
-   [ ] Deploy frontend
-   [ ] Deploy backend
-   [ ] Verify production environment
-   [ ] Prepare demo account
-   [ ] Prepare demo trip

------------------------------------------------------------------------

# 27. Demo Flow for Judges

The demo should tell one complete story.

``` text
Landing
   ↓
Login
   ↓
Dashboard
   ↓
Plan New Trip
   ↓
Choose destination
   ↓
Add multiple cities
   ↓
Select activities
   ↓
Build itinerary
   ↓
Calendar
   ↓
Budget breakdown
   ↓
Generate public share link
   ↓
Open public itinerary
```

The strongest demo is not "look at all our screens."

It is:

**"Watch me plan a real multi-city trip from zero to a shareable
itinerary."**

------------------------------------------------------------------------

# 28. Definition of Done

A feature is not done merely because the UI exists.

A feature is done when:

``` text
UI
 ↓
API
 ↓
Validation
 ↓
Database
 ↓
Error handling
 ↓
Refresh persistence
```

all work.

For example, "Create Trip" is complete only when:

-   [ ] User fills form
-   [ ] Frontend validates
-   [ ] API receives request
-   [ ] Backend validates
-   [ ] Backend verifies ownership
-   [ ] Database saves trip
-   [ ] API returns created trip
-   [ ] UI updates
-   [ ] Refresh still shows the trip

------------------------------------------------------------------------

# 29. What Not To Build During The First Pass

Do not spend early hackathon time on:

-   Microservices
-   Redis
-   Celery
-   Kafka/RabbitMQ
-   Kubernetes
-   Complex AI agents
-   Custom authentication
-   Flight booking APIs
-   Hotel booking APIs
-   Real-time collaboration
-   Advanced recommendation models
-   Complex admin analytics

The architecture is deliberately a **modular monolith**:

``` text
Next.js
   |
FastAPI
   |
PostgreSQL
```

That is fast enough for the hackathon and clean enough to explain to
judges.

------------------------------------------------------------------------

# 30. Final Architecture Decision

## Frontend

**Next.js + React + TypeScript + Tailwind + shadcn/ui**

## Backend

**FastAPI + Pydantic + SQLAlchemy + Alembic**

## Database

**PostgreSQL on Supabase**

## Auth

**Supabase Auth**

## Storage

**Supabase Storage**

## Communication

**REST/JSON**

## Deployment

**Vercel + Render/Railway**

## Architecture Style

**Modular monolith**

## Core data model

``` text
Profile
  ↓
Trip
  ↓
Trip Stop
  ↓
Itinerary Item
  ↓
Activity
  ↓
City
```

with:

``` text
Trip
 ├── Expenses
 ├── Shares
 └── Community Posts
```

------------------------------------------------------------------------

# 31. Immediate Next Actions

Before anyone starts feature development:

1.  Freeze this architecture.
2.  Create the Supabase project.
3.  Create the GitHub repository.
4.  Create the `backend` FastAPI project.
5.  Create the `frontend` Next.js project.
6.  Create the PostgreSQL schema through SQLAlchemy/Alembic.
7.  Seed cities and activities.
8.  Implement authentication verification.
9.  Implement the first API: `POST /trips`.
10. Connect the first frontend page to the API.
11. Then parallelize the remaining work.

**The database schema and API contract in this document should be
treated as the team's source of truth during the hackathon.**
