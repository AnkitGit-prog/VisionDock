# 🎓 Smart Attendance — Face Registration Portal

A production-ready **Face Registration Portal** for AI-powered attendance systems. Students register their face data via webcam or photo upload, and the data is used for face recognition-based attendance.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas + Mongoose |
| File Storage | Cloudinary (via multer-storage-cloudinary) |
| Auth | JWT (Admin only) |
| Deployment | Vercel (frontend) + Render (backend) |

---

## 📁 Project Structure

```
smart-attendance/
├── client/          # React Vite frontend
└── server/          # Node.js Express backend
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account
- Cloudinary account

### 1. Clone & Setup

```bash
git clone <your-repo>
cd smart-attendance
```

### 2. Configure Backend

```bash
cd server
cp .env.example .env
# Fill in your environment variables in .env
npm install
```

### 3. Configure Frontend

```bash
cd client
# Create .env.local (optional — for production API URL)
echo "VITE_API_URL=http://localhost:5000/api" > .env.local
npm install
```

### 4. Seed Admin Account

```bash
cd server
npm run seed
```

### 5. Run Development Servers

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

The app will be available at: **http://localhost:5173**

---

## 🔑 Environment Variables

### Server (`server/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `my-cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `abc...` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | `super-secret-key-...` |
| `ADMIN_EMAIL` | Initial admin email | `admin@college.edu` |
| `ADMIN_PASSWORD` | Initial admin password | `Admin@123456` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

---

## 📡 API Endpoints

### Student Routes (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/students/register` | Register student with face photos |
| `GET` | `/api/students/status?rollNumber=...` | Check registration status |

### Admin Routes (JWT Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/admin/login` | Admin login → returns JWT |
| `GET` | `/api/admin/stats` | Dashboard statistics |
| `GET` | `/api/admin/students` | List students (paginated, searchable) |
| `GET` | `/api/admin/students/:id` | Student details |
| `DELETE` | `/api/admin/students/:id` | Delete student + Cloudinary images |
| `GET` | `/api/admin/download` | Export dataset as JSON |
| `PATCH` | `/api/admin/students/:id/status` | Update status (pending/active/rejected) |

---

## 🌐 Deployment Guide

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Set **Root Directory**: `server`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add all environment variables in Render dashboard
7. Deploy → copy the service URL

### Frontend → Vercel

1. Create new project on [vercel.com](https://vercel.com)
2. Set **Root Directory**: `client`
3. Add environment variable:
   ```
   VITE_API_URL=https://your-render-service.onrender.com/api
   ```
4. Update `FRONTEND_URL` in Render to your Vercel URL
5. Deploy!

### Post-Deployment

After backend is live, seed the admin:
```bash
cd server
NODE_ENV=production node scripts/seedAdmin.js
```

---

## 🎯 Features

### Student Registration
- ✅ 2-step form with validation
- ✅ Roll number availability check
- ✅ Live webcam face capture with face guide overlay
- ✅ 3-second countdown timer for hands-free capture
- ✅ Drag-and-drop image upload
- ✅ Minimum 5, maximum 10 face photos
- ✅ Automatic Cloudinary upload with face crop optimization
- ✅ Mobile-responsive dark UI

### Admin Dashboard
- ✅ Secure JWT authentication
- ✅ Dashboard statistics (total, pending, active, recent)
- ✅ Searchable, filterable, paginated student table
- ✅ Student detail modal with all face photos
- ✅ Status management (pending → active/rejected)
- ✅ Delete student + Cloudinary cleanup
- ✅ JSON dataset export for ML pipeline

---

## 🔒 Security

- Helmet.js security headers
- CORS restricted to specified frontend URL
- Rate limiting: 100 req/15min global, 5 reg/hr per IP, 10 login/15min
- JWT token expiry: 7 days
- Duplicate prevention via MongoDB unique indexes
- IP address logging for fraud prevention
- Passwords hashed with bcrypt (12 rounds)

---

## 📸 Photo Guidelines for Students

- ✅ Use **good lighting** — face should be clearly visible
- ✅ Take from **different angles** (front, left, right)  
- ✅ **Plain background** preferred
- ❌ Avoid glasses or hat
- ❌ Avoid blurry or dark photos

---

## 📞 Support

For issues, contact the system administrator or create a GitHub issue.

---

*Built with ❤️ for smart campuses*
