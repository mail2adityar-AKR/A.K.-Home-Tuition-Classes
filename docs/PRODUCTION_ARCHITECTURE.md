# A.K. Home Tuition Classes — Production Architecture Document

This document outlines the recommended production architecture to transition the **Interactive Demo Prototype** into a secure, maintainable live platform (starting with a lean ₹30,000 MVP stack and scaling as student enrollment grows).

> **Note:** This specification is intentionally separate from the current browser-local frontend prototype. No paid services or backend credentials are connected inside the demo app.

---

## 1. Real Authentication
- **Recommended MVP:** Firebase Authentication (Email/Password + Phone OTP for Indian parents/students) or Supabase Auth (PostgreSQL-native JWT sessions).
- **Session Handling:** Short-lived signed ID tokens / HTTP-only secure cookies; automatic token refresh; password reset via email/SMS.
- **Account Provisioning:** Admin creates student/teacher accounts (or approves enrolled students after fee confirmation) rather than allowing open unverified access to paid batches.
- **Rate Limiting & Bot Protection:** Enforce login throttling and CAPTCHA/Turnstile on admission enquiry forms and login endpoints.

## 2. Student Database
- **Core Entity (`students`):**
  - `id` (UUID), `auth_uid` (unique FK to auth provider), `full_name`, `parent_name`, `phone`, `email`, `class_level` (1–10), `board` (`CBSE` | `ICSE` | `Bihar Board`), `mode` (`online` | `home_tuition` | `hybrid`), `is_active` (boolean), `joined_at`, `updated_at`.
- **Enrollments Join Table (`enrollments`):**
  - `id`, `student_id`, `course_id`, `assigned_by`, `starts_at`, `expires_at`, `status` (`active` | `suspended` | `expired`).
- **Indexing:** Index `(class_level, board, is_active)` and unique index on `phone`/`email` as appropriate for sibling deduplication.

## 3. Teacher & Admin Permissions (Server-Side RBAC)
- **Roles:** `admin`, `teacher`, `student` (plus future `parent`).
- **Enforcement:**
  - **PostgreSQL Row-Level Security (RLS)** or **Firestore Security Rules** + custom JWT role claims.
  - **Admin:** Full CRUD over students, teachers, subjects, courses, enrollments, enquiries, global settings, and fee records.
  - **Teacher:** Read/write strictly limited to courses, lectures, live classes, study materials, and quizzes where `teacher_id = current_user.id` (or assigned mapping table `course_teachers`). No access to global settings, student deactivation, or admission leads.
  - **Student:** Read-only access to published courses/lectures/materials assigned via active `enrollments`; write access restricted to own `lecture_progress`, `quiz_attempts`, and allowed profile contact fields.
- Never rely on hiding sidebar items in React for authorization.

## 4. Course, Subject & Chapter Database
- **`subjects`:** `id`, `name`, `slug`, `description`, `thumbnail_url`, `sort_order`.
- **`courses`:** `id`, `subject_id`, `title`, `class_level`, `board`, `teacher_id`, `description`, `thumbnail_url`, `published`, `featured`, `created_at`.
- **`chapters`:** `id`, `course_id`, `title`, `sort_order`, `summary`.
- **`lectures`:** `id`, `course_id`, `chapter_id`, `title`, `description`, `key_points` (JSONB/array), `duration_seconds`, `video_provider` (`bunny` | `mux` | `youtube_unlisted` | `r2`), `video_asset_id`, `sort_order`, `published`.
- **`lecture_progress`:** Composite PK `(student_id, lecture_id)`, `completed` (boolean), `last_position_sec`, `updated_at`.

## 5. Video Storage
- **MVP Budget Option:** Unlisted YouTube / Vimeo Pro embeds (lowest storage cost; weak anti-sharing protection) OR **Cloudflare R2** / **Bunny Stream** (low egress cost, pay-as-you-go).
- **Recommended Growth Option:** **Bunny Stream** or **Mux** — direct authenticated upload via presigned upload URLs from the backend API so large `.mp4` files never pass through the app server.
- **Database Stores Metadata Only:** Never store raw video binaries in the database.

## 6. Video Streaming & Protection
- **Adaptive Bitrate (HLS):** Transcode uploaded lectures into `360p / 480p / 720p / 1080p` HLS segments so students on variable Patna mobile data connections stream smoothly without buffering.
- **Access Control:** Generate short-lived **signed playback URLs / tokens** (expiring in 1–2 hours) only after verifying the student has an active enrollment for that course.
- **Optional Deterrence:** Dynamic student phone/email watermark overlay and domain-locked embed allowlists (note: no browser mechanism stops external camera recording).

## 7. Study Material Storage
- **Object Storage:** Private bucket on **Cloudflare R2**, **AWS S3**, or **Firebase Storage**.
- **Upload Flow:** Validate MIME type (`application/pdf` only) and max size (e.g., 20 MB); rename files to random UUID keys; save original display filename in `study_materials` table.
- **Download Flow:** Issue short-lived signed download URLs (e.g., 5-minute TTL) after server-side enrollment check.

## 8. Quiz Results & Assessment Engine
- **`quizzes`:** `id`, `course_id` (optional), `subject_id`, `class_level`, `title`, `duration_minutes`, `published`, `created_by`.
- **`quiz_questions`:** `id`, `quiz_id`, `question_text`, `options` (JSONB), `correct_index` (server-only!), `explanation`, `sort_order`.
- **`quiz_attempts`:** `id`, `quiz_id`, `student_id`, `started_at`, `submitted_at`, `score`, `total`, `percentage`, `answers` (JSONB).
- **Security Critical:** Never send `correct_index` to the student browser before submission. Grade answers **server-side** on `/api/quizzes/:id/submit`, enforce timer deadlines server-side (`submitted_at - started_at <= duration + grace`), and return explanations after scoring.

## 9. Admission Enquiries
- **`enquiries`:** `id`, `student_name`, `parent_name`, `phone`, `class_level`, `board`, `preferred_mode`, `message`, `status` (`new` | `contacted` | `demo_scheduled` | `enrolled` | `archived`), `assigned_to`, `created_at`, `updated_at`.
- **Notifications:** Trigger automated WhatsApp/email alert (via Resend/SMTP or WhatsApp Business API) to `ak7082696@gmail.com` on each new enquiry.
- **Spam Prevention:** Honeypot field + rate limiting per IP + Turnstile/reCAPTCHA.

## 10. Google Meet Scheduling
- **MVP Approach (Zero Extra API Cost):** Teacher creates a Meet link in Google Calendar/Meet and pastes the validated `https://meet.google.com/...` URL into the **Live Classes** form (`live_classes` table).
- **Automated Phase 2 Option:** Integrate **Google Workspace OAuth + Google Calendar API** (`conferenceData.createRequest`) to auto-generate unique Meet links per scheduled session, send calendar invites to enrolled students, and optionally pull attendance logs via Google Workspace reports.

## 11. Backups & Disaster Recovery
- **Database:** Daily automated point-in-time snapshots (7–30 day retention) stored in a separate region/bucket.
- **Object Storage:** Enable versioning on PDF buckets; maintain a weekly encrypted backup export of `students`, `enrollments`, `courses`, and `quiz_attempts`.
- **Restore Drills:** Perform quarterly restore tests to verify backup integrity.

## 12. Security Baseline
- Enforce HTTPS/TLS everywhere and HSTS headers.
- Strict Content Security Policy (CSP) allowing only trusted media/iframe origins (YouTube/Vimeo/Bunny/Google Fonts).
- Validate and sanitize all API inputs with Zod / JSON Schema; parameterize all SQL queries.
- Never embed private API keys, SMTP passwords, or storage secrets in client bundles (`VITE_*`).
- Maintain audit logs (`audit_logs` table) for admin enrollment changes, deletions, and role updates.
- Display clear privacy policy for minor students' parent/guardian contact data (DPDP Act 2023 compliance in India).

## 13. Deployment & CI/CD
- **Frontend:** Vite/React production build deployed on **Vercel**, **Cloudflare Pages**, or **Google Cloud Run**.
- **Backend API:** Node.js (Express/Fastify) or serverless functions (Supabase Edge Functions / Cloud Run) with separate `staging` and `production` environments.
- **CI Pipeline:** Run `tsc --noEmit`, ESLint, unit/integration tests, and production build on every push to `main`.
- **Monitoring:** Basic uptime ping monitor + Sentry (free tier) for runtime error alerts.

## 14. Expected Recurring Infrastructure Requirements (Indicative Monthly Estimates)

Estimates assume an initial coaching institute scale of **100–300 active students**:

| Component | Lean MVP Option | Estimated Cost / Month (INR) |
| :--- | :--- | :--- |
| Domain Name (`.in` / `.com`) | Annual renewal amortized | ₹80 – ₹150 |
| Frontend Hosting | Vercel / Cloudflare Pages (Free tier) | ₹0 |
| Database + Auth | Supabase / Firebase (Free → Pro tier) | ₹0 – ₹2,100 |
| Backend API | Cloud Run / Render starter | ₹0 – ₹700 |
| PDF File Storage | Cloudflare R2 (10 GB free) | ₹0 – ₹150 |
| Video Streaming | Unlisted YouTube (₹0) or Bunny Stream (pay-per-use) | ₹0 – ₹1,000 |
| Transactional Email | Resend / Brevo (free tier) | ₹0 |
| Live Classes | Google Meet (personal / Workspace account) | ₹0 – ₹150 / host |
| **Estimated Monthly Total** | **Start at ₹0–₹500; scale as enrollments grow** | **₹80 – ₹4,250 / mo** |

*(Phase 2 optional costs: Payment gateway ~2% per transaction via Razorpay, WhatsApp Business API template fees, and Google Play / Apple Developer accounts for native mobile apps.)*
