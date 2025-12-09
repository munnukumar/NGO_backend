## NGO Crowdfunding Platform — Full Stack Application

A complete, scalable, and secure NGO crowdfunding platform where users can participate in funding campaigns, subscribe to recurring donation plans, view public analytics, and manage payments. Admins can create funding plans, set goals, track progress, and manage donors.

# Features
Authentication & Authorization

JWT Access + Refresh Token Flow

Role-based access (Admin, User)

Secure password hashing (bcrypt)

CORS protection

Secure cookie storage for refresh tokens

# Donation & Funding System

Users can donate or subscribe to recurring plans:

$1 / month

$5 / quarter

$10 / half year

Admin can create unlimited plans

Auto-deduct donations using scheduled cron job

Funding auto-closes when goal is reached

Users can add payment methods (card/bank)

# Public Analytics (Visible to Everyone)

Total funds raised

Total active campaigns

Donation trends (monthly/yearly)

Number of donors

Plan-wise contributors

Campaign progress bars

Optional: Top donors (anonymized)

# Backend Features

Node.js + Express + TypeScript

MongoDB + Mongoose

Complete error handling

DTO validation with Joi

Logging with Winston

Security:

JWT rate limiting

Helmet

Bruteforce attack protection

Cron jobs for payments

Modular folder structure

API versioning


# Backend Setup Commands
mkdir ngo-backend
cd ngo-backend
npm init -y

Install dependencies:
npm install express mongoose dotenv cors jsonwebtoken bcryptjs joi helmet morgan winston express-rate-limit

Dev dependencies:
npm install -D typescript ts-node-dev @types/express @types/node @types/cors @types/jsonwebtoken @types/bcryptjs

Initialize TypeScript:
npx tsc --init

Run project:
npm run dev


# Backend .env:

PORT=5000
MONGO_URI=mongodb://localhost:27017/ngo_crowdfunding
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Technologies Used
Backend

Node.js

TypeScript

Express

MongoDB

JWT Auth

Cron Jobs

Winston Logging