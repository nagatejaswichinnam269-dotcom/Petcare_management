# 🐾 PetCare Management System

A full-featured **MERN Stack** pet care management application for Pet Owners, Veterinarians, and Admins.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (7-day tokens) |
| UI Library | Recharts, React Icons |

---

## 📦 Project Structure

```
pet_care/
├── server/          ← Express API (port 5000)
│   ├── models/      ← Mongoose models
│   ├── routes/      ← API endpoints
│   ├── middleware/  ← JWT auth middleware
│   ├── uploads/     ← Pet image uploads
│   ├── index.js     ← Entry point
│   ├── seed.js      ← Demo data seeder
│   └── .env         ← Environment config
├── client/          ← React + Vite (port 3000)
│   └── src/
│       ├── context/     ← Auth context
│       ├── services/    ← Axios API layer
│       ├── components/  ← Shared UI components
│       └── pages/       ← All page components
└── package.json     ← Root scripts
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** v16+ 
- **MongoDB** running locally on `mongodb://localhost:27017`

### Step 1 — Install MongoDB
Download from: https://www.mongodb.com/try/download/community  
Start MongoDB: `mongod` (or use MongoDB Compass)

### Step 2 — Install Backend
```bash
cd server
npm install
```

### Step 3 — Install Frontend
```bash
cd client
npm install
```

### Step 4 — Seed Demo Data (Optional)
```bash
cd server
node seed.js
```

### Step 5 — Start Backend (Terminal 1)
```bash
cd server
npm run dev
```

### Step 6 — Start Frontend (Terminal 2)
```bash
cd client
npm run dev
```

Open: **http://localhost:3000**

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| 🔑 Admin | admin@petcare.com | admin123 |
| 👨‍⚕️ Vet 1 | sarah@petcare.com | vet1234 |
| 👨‍⚕️ Vet 2 | james@petcare.com | vet1234 |
| 🐾 Owner 1 | alice@example.com | owner123 |
| 🐾 Owner 2 | bob@example.com | owner123 |

---

## ✨ Features

### 🐾 Pet Owner
- Register/login with secure JWT auth
- Add & manage pet profiles (photo, species, breed, medical info)
- Book appointments with available vets
- View vaccination history & due dates
- Browse all registered veterinarians

### 👨‍⚕️ Veterinarian
- Role-specific dashboard with today's appointments
- Manage appointment status (confirm/complete/no-show)
- Add diagnosis, prescription, and follow-up dates
- Record vaccinations for patients
- Create/edit professional profile

### ⚙️ Admin
- Full access to all pets, appointments, and vaccinations
- User management (activate/deactivate accounts)
- View all vet profiles
- System-wide statistics dashboard with charts

---

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/me` | GET | Get current user |
| `/api/pets` | GET/POST | List/create pets |
| `/api/pets/:id` | GET/PUT/DELETE | Pet CRUD |
| `/api/appointments` | GET/POST | List/create appointments |
| `/api/appointments/:id` | GET/PUT/DELETE | Appointment CRUD |
| `/api/vets` | GET | List active vets |
| `/api/vets/profile` | POST/PUT | Vet profile management |
| `/api/vaccinations` | GET/POST | Vaccination records |
| `/api/dashboard/stats` | GET | Role-based stats |
