# ServeNest - Food Ordering Platform

A production-ready full-stack food ordering platform with Customer, Admin, and Delivery Partner roles.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Redux Toolkit
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MySQL (Sequelize ORM)
- **Payment**: Razorpay
- **Real-time**: Socket.io for order tracking

## Features
- **Authentication**: JWT based login/register with role-based access.
- **Customer**: Browse menu, cart, checkout (Razorpay/COD), live tracking.
- **Admin**: Dashboard, manage products, manage orders, assign delivery partners.
- **Delivery**: View assigned orders, update status (Preparing -> Out for Delivery -> Delivered).

## Setup Instructions

### Backend
1. Install dependencies: `npm install`
2. Configure `.env` with your MySQL and Razorpay credentials.
3. Start dev server: `npm run dev` (This runs `tsx server.ts` which handles both backend and frontend in dev mode).

### Database
The app uses Sequelize to automatically sync models. Ensure your MySQL server is running and the database specified in `.env` exists.

### Frontend
The frontend is integrated with the Express server via Vite middleware.
Access it at `http://localhost:3000`.

### Mobile App
The `mobile/` directory contains a basic React Native structure. To run:
1. `cd mobile`
2. `npm install`
3. `npx react-native run-android` or `npx react-native run-ios`
"# servenest" 
"# Servenest" 
