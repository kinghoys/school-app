# MarkPro — School Marks & Analytics Platform

A **Next.js + Firebase** web application for managing academic marks, attendance, sessions, and analytics across all school roles.

## Roles
| Role | Access |
|------|--------|
| 🔴 Super Admin | Full system: classes, subjects, templates, all management |
| 🟠 Admin (HOD) | Approvals, students, teachers, report cards, analytics |
| 🟣 Teacher | Sessions, attendance, marks entry, analytics, doubts |
| 🟢 Student | My grades, attendance history, announcements, doubts |
| 🟡 Parent | Children overview and reports |

## Tech Stack
- **Frontend:** Next.js 14 (App Router), Vanilla CSS, Inter font
- **Backend:** Firebase (Auth + Firestore)
- **AI:** Google Gemini 2.0 Flash (template generation)
- **Mobile:** Fully responsive with hamburger sidebar

## Key Features
- 🧪 **Sessions** — Lab/Mid/Assignment mark entry via reusable templates
- 📝 **Marks Entry** — Keyboard-navigable table (Enter/↑↓), CSV import/export
- ✅ **Attendance** — Per-class/subject with bulk mark, history & analytics
- 📈 **Analytics** — Overview + Student-wise view with CSV export, at-risk flags
- 📄 **Report Cards** — Auto-generated printable cards using live Firestore data
- 📋 **Templates** — Manual builder + AI-powered template generation (Gemini)
- 📢 **Announcements** — Post, edit, pin, target by audience/class
- 💬 **Doubts & Q&A** — Student questions with teacher replies

## Setup

### 1. Clone & Install
```bash
cd web
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env.local
# Fill in your Firebase and Gemini API keys
```

### 3. Run Dev Server
```bash
npm run dev
# Open http://localhost:3000
```

### 4. Seed Test Accounts (first time)
Open `http://localhost:3000/seed-data` and click **Seed Test Accounts**.

> ⚠️ Delete `/seed-data/page.js` before deploying to production.

## Environment Variables
See [`web/.env.example`](./web/.env.example) for required keys.

## Project Structure
```
school_app/
├── web/                    # Next.js app
│   ├── src/app/
│   │   ├── dashboard/      # All dashboard pages by role
│   │   ├── api/            # API routes (AI template generation)
│   │   └── globals.css     # Design system + responsive styles
│   └── .env.local          # 🔒 Not committed
├── firestore.rules         # Firestore security rules
├── firestore.indexes.json  # Firestore composite indexes
└── firebase.json           # Firebase config
```

## Deployment
See [DEPLOY_INSTRUCTIONS.md](./DEPLOY_INSTRUCTIONS.md).
