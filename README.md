<div align="center">
  <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" width="100%" alt="Food Campus Banner" style="border-radius: 12px; margin-bottom: 20px;">
</div>

<h1 align="center">Food Campus 2</h1>

<div align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white" alt="Django" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License MIT" />
</div>

<br />

<div align="center">
  <strong>State-of-the-Art Food Ordering Experience Tailored specifically for the IIT (ISM) Dhanbad community.</strong>
</div>

<br />

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Overview

**Food Campus 2** is a comprehensive, multi-platform food delivery ecosystem bridging the gap between hungry students and campus food joints. Built with a stunning dark-themed glassmorphism philosophy, the platform ensures an incredibly smooth, fast, and visually premium ordering experience from cart to delivery.

---

## 💡 Key Features

- 🍔 **Multi-vendor Ecosystem**: Seamlessly browse multiple food joints catered to ISM's food joints, like RD, Boudi, and Core 6 canteens.
- ⚡ **Real-time Order Workflow**: Intuitive order tracking pipeline from "Pending" to "Delivered".
- 🎨 **Premium UI/UX Aesthetics**: Modern glassmorphism UI, sleek dark mode tailored for late-night study sessions, and fluid micro-interactions powered by Framer Motion.
- 👨‍🍳 **Role-based Authentication**: Dedicated immersive dashboards and unique UI flows for **Students**, **Delivery Agents**, and **Administrators**.
- 📍 **Smart Address Management**: Save and manage multiple delivery nodes (Hostel Blocks, Library, Departments) with easy default-selection during checkout.
- 🛒 **Frictionless Checkout**: Multi-step checkout with cart validation, active shop tracking, and multiple payment methods.

---

## 🛠️ Technology Stack

| Architecture | Technologies |
| --- | --- |
| **Frontend UI** | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Sonner |
| **State & Data** | Zustand (Global State), TanStack React Query (API Caching) |
| **Backend API** | Django 5, Django REST Framework, JWT Authentication |
| **Database** | SQLite (Development) / PostgreSQL Ready |
| **Design System** | Custom Glassmorphism Theme, Token-based CSS Architecture |

---

## 📁 Project Structure

### Backend (Django REST API)
```text
Food Campus 2/backend/FoodCampus/
├── accounts/         # Custom User Models, Roles & Address APIs 
├── delivery/         # Delivery Agent Logic & Assignments
├── foodcourts/       # Campus Food Court Groupings
├── menu/             # Menu Items, Categories & Customizations
├── orders/           # Order Processing & Cart Management
├── shops/            # Shops, Reviews & Ratings
├── tracking/         # Order Status Timeline endpoints
└── manage.py         # Django Core System Script
```

### Frontend (React + Vite)
```text
Food Campus 2/frontend/
├── public/           # Static Assets (Images, Icons)
└── src/
    ├── components/   # Reusable UI (Cards, Layouts, Modals)
    ├── hooks/        # Custom React Query API Hooks
    ├── pages/              
    │   ├── admin/    # Admin Dashboard views
    │   ├── agent/    # Delivery Agent views
    │   └── student/  # End-user views (Home, Profile, Checkout...)
    ├── stores/       # Zustand State Stores (Auth, Cart, Theme)
    ├── App.jsx       # Root Router Logic
    ├── index.css     # Core Tailwind & Glassmorphism Tokens
    └── main.jsx      # React Entry Point
```

---

## 🔧 Installation & Setup

### 1. Repository Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/food-campus-2.git

# Enter the root directory
cd "food-campus-2"
```

### 2. Backend Configuration

```bash
# Navigate to the backend directory
cd backend/FoodCampus

# Create a virtual environment
python -m venv venv

# Activate Virtual Environment (Windows)
venv\Scripts\activate
# Activate Virtual Environment (Mac/Linux)
source venv/bin/activate

# Install strictly defined requirements
pip install -r requirements.txt

# Migrate Database schemas
python manage.py makemigrations
python manage.py migrate

# Initialize the Server
python manage.py runserver
```
> The API will be available at `http://localhost:8000/api/`

### 3. Frontend Configuration

```bash
# Navigate to frontend
cd frontend

# Install node dependencies
npm install

# Start Vite Development Server
npm run dev
```
> The Application will be available at `http://localhost:5173/`

---

## 🌐 API Documentation

The backend utilizes Django REST framework to provide stateless, fast internal routing.
To hit specific endpoints related to domains:
- `/api/accounts/` - User authentication and details.
- `/api/menu/` - Querying items from specific branches.
- `/api/orders/` - Cart conversion to actual deliveries.

*(See internal Django docs or implement Swagger for full endpoint maps in production)*

---

## 🤝 Contributing

We love your input! We want to make contributing to this project as easy and transparent as possible. Please see our [Contributing Guidelines](CONTRIBUTING.md) to understand how you can help. 

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
