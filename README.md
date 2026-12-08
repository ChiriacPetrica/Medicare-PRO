# 🩺 Medicare PRO – Digital platform for private medical practices

**Medicare PRO** is a full-stack web app for a small medical practice. Patients book appointments, keep their medical record and documents in one place, pay online and message their doctor. Doctors see their schedule, update patient records, prescribe medication and track activity on a dashboard.

The repository has two parts:

- `medicare-pro-frontend` – the user interface (React + TypeScript + Vite)
- `medicare-pro-backend` – the REST API (Express + MongoDB)

---

## 🚀 Features

🔐 **Authentication and roles**

- Registration and login with JWT; passwords hashed with bcrypt
- Two roles, `doctor` and `patient`, each with its own dashboard and permissions
- Protected routes on both the client and the API

🧍 **Medical records**

- Every new patient gets a medical record automatically
- Fields: blood type, weight, height, age, allergies, chronic conditions, surgeries, medications, notes
- Patients can edit their own record; doctors can edit their patients' records
- Export the record as a PDF (generated server-side with PDFKit)

📄 **Medical documents**

- Upload, download and delete PDF files (prescriptions, referrals, test results)
- Files are stored in MongoDB with GridFS
- Doctors can open their patients' documents

📅 **Appointments**

- 30-minute slots between 9:00 and 17:00 (Europe/Bucharest time zone)
- Booked slots show as unavailable to other patients; past times are hidden
- Doctors can complete a consultation (and prescribe medication) or cancel it
- Appointment statuses: `confirmed`, `completed`, `cancelled`

💳 **Payments**

- Pay for completed consultations by card through Stripe (50 RON per visit)
- Saved payment methods page (only the masked card number is stored)

💬 **Messaging**

- Direct messages between patients and doctors

📊 **Doctor dashboard**

- Appointments today and this month, number of patients
- Charts: appointments per day, patient age groups, common conditions, prescriptions per month (Recharts)

🤖 **Virtual assistant**

- "Sana" takes a description of symptoms and suggests a likely cause and general advice (OpenAI `gpt-4o-mini`)

📰 **Extras**

- Health articles (blog) page
- Light, dark and system themes

---

## 🧰 Tech stack

| Layer    | Technologies                                                                 |
| -------- | ---------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui (Radix), React Router 7, React Hook Form + Zod, Recharts, Framer Motion, Stripe.js |
| Backend  | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Multer + GridFS, PDFKit, Stripe, date-fns |
| Database | MongoDB Atlas                                                                |
| Hosting  | Vercel (frontend), Render (backend)                                          |

---

## ⚙️ Running locally

**Requirements:** Node.js 18+, pnpm, a MongoDB database (Atlas or local) and a Stripe test account.

### Backend

```bash
cd medicare-pro-backend
pnpm install
pnpm dev        # starts on http://localhost:5000 with nodemon
```

Create `medicare-pro-backend/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
JWT_SECRET=<a long random string>
STRIPE_SECRET_KEY=sk_test_...
FRONTEND_URL=http://localhost:5173
PORT=5000
```

### Frontend

```bash
cd medicare-pro-frontend
pnpm install
pnpm dev        # starts on http://localhost:5173
```

Create `medicare-pro-frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_OPENAI_API_KEY=sk-...
```

> **Note:** `VITE_` variables are bundled into the client code, so the OpenAI key is visible to anyone using the app. For a public deployment, move the assistant call behind a backend endpoint.

---

## 📁 Project structure

```
medicare-pro-backend/
  server.js               # Express app, MongoDB connection, route mounting
  src/
    controllers/          # auth, appointments, payments, doctor dashboard
    middleware/           # JWT auth guard, file uploads
    models/               # User, MedicalRecord, Appointment, Message, PaymentMethod
    routes/               # /api/auth, /api/user, /api/appointments, /api/doctor, /api/payment, /api/payment-methods, /api/messages

medicare-pro-frontend/
  src/
    components/           # layout, medical, payments and shadcn/ui components
    context/              # AuthContext
    pages/                # dashboards, appointments, profile, patients, messages, payments, blog
    schemas/              # Zod validation schemas
    services/             # API clients
```
