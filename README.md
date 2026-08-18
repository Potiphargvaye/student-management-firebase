# EduTrack — Student Management System

A responsive Student Management System built with **Next.js (App Router) +
TypeScript + Firebase + Tailwind CSS**. Students and teachers share a single
dashboard shell; navigation and available actions change based on the
authenticated user's role.

This is a **separate, standalone project** from Skylin Weather — it does not
share code, a Firebase project, or a database with it.

## 1. Features

- Firebase Authentication (email/password, Google, Apple)
- Role-based access (`student` / `teacher`) stored in Firestore, enforced
  both in the UI and in Firestore security rules
- One shared dashboard shell — navigation/actions differ by role, not the
  page layout itself
- Attendance: students view their history; teachers mark present/absent
- Leave requests: students submit and track status; teachers approve/reject
- Student directory + "Add Student" (Firestore record only — see note below)
- Charts (Recharts): present/absent breakdown, monthly attendance trend
- React Hook Form + Zod validation on every form
- Loading, empty, and error states throughout — no blank screens

## 2. Getting started

```bash
npm install
cp .env.example .env
# fill in .env with your Firebase project's values (see section 4 below)
npm run dev
```

Then open `http://localhost:3000`.

```bash
npm run build   # type-checks and builds for production
npm run lint     # ESLint
```

## 3. Project structure

```
src/
├── app/
│   ├── page.tsx                    # Public landing page
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── (dashboard)/                 # Route group — shares one protected layout
│       ├── layout.tsx                # ProtectedRoute + DashboardShell
│       ├── dashboard/page.tsx        # Shared overview (role-conditional content)
│       ├── attendance/page.tsx       # Student view + teacher mark-attendance form
│       ├── leave/page.tsx            # Student-only — Ask Leave
│       ├── reports/page.tsx          # Student-only — charts
│       ├── approvals/page.tsx        # Teacher-only — approve/reject leave
│       ├── students/page.tsx         # Teacher-only — student directory
│       └── students/add/page.tsx     # Teacher-only — add student record
├── components/
│   ├── auth/
│   │   ├── AuthLayout.tsx            # Split-screen layout (form + illustration)
│   │   ├── SchoolIllustration.tsx    # Original SVG artwork (no external image)
│   │   ├── LoginForm.tsx / RegisterForm.tsx
│   │   ├── GuestOnly.tsx             # Redirects logged-in users away from /login, /register
│   │   ├── ProtectedRoute.tsx        # Redirects logged-out users to /login
│   │   ├── RoleGuard.tsx             # Extra per-page role check (e.g. /approvals)
│   │   └── icons/ (GoogleIcon, AppleIcon — real brand marks)
│   ├── dashboard/
│   │   ├── DashboardShell.tsx        # Sidebar + Navbar + content wrapper
│   │   ├── Sidebar.tsx               # Filters nav items by role
│   │   └── Navbar.tsx                # User info + logout
│   ├── charts/
│   │   ├── AttendancePieChart.tsx
│   │   └── MonthlyAttendanceChart.tsx
│   └── ui/ (StatCard, EmptyState, LoadingScreen, LeaveStatusBadge)
├── context/
│   └── AuthContext.tsx               # Firebase auth + Firestore profile + role
├── firebase/
│   └── config.ts                     # Firebase SDK init (env-driven)
├── lib/
│   ├── firestore.ts                  # All Firestore reads/writes live here
│   ├── firebaseErrors.ts             # Friendly error messages
│   ├── attendanceStats.ts            # Chart data aggregation helpers
│   └── navigation.ts                 # Single source of truth for sidebar links
├── schemas/
│   ├── authSchemas.ts                # Login/Register Zod schemas
│   └── formSchemas.ts                # Leave/Attendance/AddStudent Zod schemas
└── types/index.ts                    # UserRole, AttendanceStatus, LeaveStatus, etc.
```

## 4. Firebase Console setup (manual steps you must perform)

1. Go to console.firebase.google.com and create a **new project** (use a
   different project than Skylin Weather so student data stays separate).
2. **Authentication → Sign-in method** → enable:
   - **Email/Password**
   - **Google** (toggle on, no extra config needed for basic use)
   - **Apple** — enable in Firebase, then complete the required Services ID
     + redirect URL + key setup in your **Apple Developer account** (this
     part happens outside Firebase and outside this codebase).
3. **Firestore Database** → Create database → start in production mode →
   pick a region.
4. Once the database exists, go to **Firestore → Rules** and paste the
   contents of `firestore.rules` (included in this project), then Publish.
5. **Project Settings** (gear icon) → General → scroll to "Your apps" →
   click the Web icon to register a web app → copy the config values shown
   into your `.env` file:

   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

6. Restart `npm run dev` after editing `.env` — Next.js only reads env
   files at startup.

### Email verification (optional)

`AuthContext.register()` calls `sendEmailVerification()` automatically
after account creation, wrapped so it never blocks registration if it
fails. Firebase sends verification emails by default once Email/Password
sign-in is enabled — no extra setup needed. You can customize the email
template under **Authentication → Templates → Email address verification**.

## 5. Firestore collections

| Collection | Purpose |
|---|---|
| `users/{uid}` | One profile per authenticated account: name, email, role, createdAt. Role is set once at registration. |
| `attendance/{id}` | One doc per attendance mark: studentId, studentName, date, status, markedBy, createdAt. |
| `leaveRequests/{id}` | One doc per leave request: studentId, studentName, type, startDate, endDate, reason, status, createdAt, reviewedBy, reviewedAt. |
| `students/{id}` | Teacher-maintained directory record (name, email, status, createdAt) — not a login account (see section 7). |

## 6. Firestore security rules — what they actually enforce

The full rules are in `firestore.rules`. Key points:

- **Role is locked after registration.** A signed-in user can update their
  own `users/{uid}` document, but the rules explicitly reject any update
  that changes `role`. This is the real protection — the UI hiding
  teacher buttons is only a convenience, not the security boundary.
- **Attendance** can only be created/edited by users whose own `users/{uid}`
  document has `role == "teacher"`, and only with `markedBy` equal to
  their own uid. Students can read only their own records; teachers can
  read all.
- **Leave requests** can only be created by the student themselves, and
  must start as `status: "pending"` — a student cannot self-approve. Only
  a teacher can change `status` to approved/rejected.
- **`students` directory** is fully teacher-only for both read and write.

## 7. Important limitation: "Add Student"

Creating a real Firebase Authentication account requires the **Firebase
Admin SDK**, which must run on a trusted server — never in the browser,
since it would require exposing admin/service-account credentials to the
client. This project intentionally does not do that.

Instead, **Add Student** creates a `students/{id}` directory record only
(name, email, status: "pending"). The student still creates their own
login by visiting `/register` with that same email and choosing "Student"
as their role. For a production system, the next step would be a small
serverless function (Cloud Function) using the Admin SDK to provision
accounts and send an invite email — that's outside the scope of this
client-only assignment build.

## 8. Test procedure

### As a Student
1. Go to `/register`, fill in the form, select Student, submit.
2. You're redirected to `/dashboard` — shows attendance %, present/absent
   days, pending/approved leave, and two charts (empty-state messages if
   no data yet).
3. Go to Ask Leave, submit a request — it should immediately appear in
   "My Requests" with status "pending".
4. Go to Attendance — should show "No attendance records found" until a
   teacher marks some for you.
5. Manually try visiting `/approvals` or `/students/add` — you should be
   redirected back to `/dashboard` (RoleGuard).
6. Refresh the page — you should stay logged in (no flash of the login
   page).
7. Log out — you should land on `/login`.

### As a Teacher
1. Register a second account (different email), select Teacher.
2. On `/dashboard`, you should see Total Students, Present Today, Pending
   Leave, and Overall Attendance % — plus charts.
3. Go to Students → Add Student, add the student's name and the email
   they registered with.
4. Go to Attendance, select that student, pick today's date, mark Present
   or Absent — confirm it appears in "Recent Records" and updates the
   student's dashboard.
5. Go to Approvals — the student's pending leave request should appear;
   click Approve or Reject and confirm the student's "My Requests" table
   updates to match.
6. Confirm the sidebar does not show "Ask Leave" (that's student-only).

## 9. Known limitations / manual follow-ups

- Google/Apple sign-ups default to the `student` role (no role dropdown
  in an OAuth popup). A teacher signing up via Google/Apple would need
  their Firestore `users/{uid}.role` manually updated — documented, not
  automated, consistent with the "role changes must be controlled"
  security requirement.
- Apple Sign-In requires additional setup in your Apple Developer account
  that can't be completed from this codebase.
- "Add Student" creates a directory record, not a login — see section 7.
