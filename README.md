# 🌍 GlobeTrotter — Empowering Personalized Travel Planning

> **Official Hackathon Boilerplate & Technical Implementation Baseline**  
> Built for the **Odoo Hackathon 2026** following the frozen architecture in [GlobeTrotter_Hackathon_Roadmap.md](GlobeTrotter_Hackathon_Roadmap.md).

---

## 🚀 Tech Stack Overview

- **Frontend:** Next.js (App Router) + React 18 + TypeScript + Tailwind CSS + Lucide Icons
- **Backend:** FastAPI + Python 3.12 + Pydantic v2 + SQLAlchemy 2.x
- **Database:** PostgreSQL (via Supabase) with local SQLite fallback for instant setup
- **Authentication:** Supabase Auth JWT with local Dev Token support
- **Architecture:** Modular Monolith with clean service layers and RESTful JSON contracts

---

## 👥 Team Task Allocation & Responsibilities

| Role | Primary Responsibilities | Target Directory / Files |
| :--- | :--- | :--- |
| **Backend Lead** | Database models, migrations, auth verification, business services & REST endpoints | `backend/app/routers/`, `backend/app/services/`, `backend/app/db/` |
| **Frontend Dev 1** | Auth, Dashboard, Create Trip wizard, and My Trips listing | `frontend/src/app/dashboard/`, `frontend/src/app/trips/`, `frontend/src/app/login/` |
| **Frontend Dev 2** | Interactive Multi-City Itinerary Builder, Timeline & Calendar View | `frontend/src/app/trips/[trip_id]/build/`, `frontend/src/app/trips/[trip_id]/calendar/` |
| **Frontend Dev 3** | City & Activity Search, Budget Breakdown charts, Community stories & Admin | `frontend/src/app/explore/`, `frontend/src/app/trips/[trip_id]/budget/`, `frontend/src/app/community/` |

---

## ⚡ 2-Minute Quickstart

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Run the backend (Automatically seeds cities, activities, and demo trips!)
python run.py
```
- **API Base URL:** `http://localhost:8000/api/v1`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`

---

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install packages
npm install

# Start Next.js development server
npm run dev
```
- **Web App URL:** `http://localhost:3000`

---

## 🗺️ Screen & Route Implementation Map

| Screen # | Mockup Screen | Next.js Route | Description |
| :---: | :--- | :--- | :--- |
| **1** | Login Screen | `/login` | Email/password sign-in with One-Click Demo login |
| **2** | Registration Screen | `/signup` | Explorer registration with travel bio |
| **3** | Dashboard / Home | `/dashboard` | Banner, upcoming trips, quick actions, top regional picks |
| **4** | Create New Trip | `/trips/new` | Trip creation wizard with city suggestions |
| **5** | Build Itinerary | `/trips/[trip_id]/build` | Interactive multi-city section builder & activity scheduling |
| **6** | User Trip Listing | `/trips` | Ongoing, Upcoming, and Completed segmented tabs |
| **7** | User Profile | `/profile` | Profile info, Preplanned trips, and Previous trips |
| **8** | Destination & Sights Search | `/explore/cities`<br>`/explore/activities` | Search with region, category, budget filters & "Add to Trip" |
| **9** | Itinerary View + Budget | `/trips/[trip_id]`<br>`/trips/[trip_id]/budget` | Day-wise breakdown, expense tracker & category allocations |
| **10** | Community Hub | `/community` | Traveler stories, secret tips, like counter & publishing |
| **11** | Calendar / Timeline View | `/trips/[trip_id]/calendar` | Interactive date ribbon & chronological schedule flow |
| **12** | Admin & Analytics | `/admin` | Metrics, popular destinations, activity popularity & trends |
| **13** | Public Shared Itinerary | `/shared/[share_token]` | Read-only sharable trip link with "Clone Trip" button |

---

## 🗄️ Relational Database Schema (SQLAlchemy Models)

```
profiles (UUID PK)
   │
   ├── 1:N ── trips (UUID PK, name, start_date, end_date, status, is_public)
   │            ├── 1:N ── trip_stops (city_id FK, arrival_date, departure_date, order_index, budget)
   │            │            └── 1:N ── itinerary_items (item_type, title, date, start_time, cost)
   │            ├── 1:N ── trip_expenses (category, amount, expense_date)
   │            └── 1:N ── trip_shares (share_token UNIQUE, is_active)
   └── 1:N ── community_posts (title, content, image_url, likes_count)

cities (UUID PK, name, country, region, cost_index, popularity_score)
   └── 1:N ── activities (category, duration_minutes, estimated_cost, popularity_score)
```

---

## 🛠️ Environment Variables

### Backend (`backend/.env`)
```ini
DATABASE_URL="sqlite:///./globetrotter.db"
ALLOW_DEV_AUTH=True
DEV_USER_ID="00000000-0000-0000-0000-000000000001"
DEV_USER_EMAIL="demo@globetrotter.com"
```

### Frontend (`frontend/.env.local`)
```ini
NEXT_PUBLIC_API_URL="http://localhost:8000/api/v1"
```

---

## 🌿 Git Branching Strategy

- `main` — Production-ready code for demo presentation
- `develop` — Shared development integration branch
- `feature/auth` — Auth & profile setup
- `feature/trips` — Trip CRUD & dashboard
- `feature/itinerary` — Builder, reordering & calendar
- `feature/budget` — Cost breakdown & expenses
- `feature/explore` — City/activity search & community