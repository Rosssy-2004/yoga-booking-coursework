# Yoga Booking Web Application

## Overview
This project is a web-based yoga booking system built with Node.js, Express, Mustache, and NeDB. It allows users to browse courses, view sessions, register/login, and make bookings. It also includes organiser functionality for managing courses, sessions, participants, and users.

## Features Implemented
- Public course listing and course detail pages
- Public information/about page
- User registration, login, and logout
- Course booking and session booking
- Duplicate booking prevention
- Booking confirmation page
- Organiser dashboard
- Create and delete courses
- Create, edit, and delete sessions
- View participant lists
- Manage users and create/delete organiser accounts
- Basic automated tests

## Local Installation and Running the Site

### Requirements
- Node.js 18+ recommended
- npm

### Installation
1. Download or clone the project.
2. Open a terminal in the project folder.
3. Install dependencies:

```bash
npm install
```

### Seed the database
To populate the project with example data, run:

```bash
npm run seed
```

### Start the application
Run:

```bash
npm start
```

The application will then be available locally at:

```text
http://localhost:3000
```

## Test Accounts
No organiser account is created by default in the seed script with a password, so the easiest way to test organiser functionality is to:
1. Register a normal account through the app
2. Change that user's role in `db/users.db` from `student` to `organiser`
3. Restart the app

## Running Tests
Run:

```bash
npm test
```

## Deployment on Render

### Important note about storage
This application uses NeDB, which stores data in local `.db` files. Render web services use an **ephemeral filesystem by default**, which means data is lost whenever the service restarts or redeploys. Render only supports **persistent disks on paid web services**, not free ones. If you deploy this app on Render's free tier, treat it as a demo deployment only. Data may reset after redeploys or restarts.

### Steps to deploy
1. Push the project to a GitHub repository.
2. Log in to Render and create a new **Web Service**.
3. Connect the GitHub repository.
4. Use the following settings:
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add the following environment variable:
   - `JWT_SECRET` = your chosen secret value
6. Deploy the service.

### Optional demo reset
If needed, you can reseed locally before pushing. On free Render, any changes made to the `.db` files after deployment should be treated as temporary.

## Submission Notes
- Include this README file with the submission.
- Do **not** include the `node_modules` folder in the submission ZIP.
- Submit either:
  - a `.zip` file of the project, or
  - a link to the GitHub repository

## Project Structure
- `controllers/` - route handlers and application logic
- `models/` - database access layer
- `routes/` - API and SSR routes
- `services/` - business logic
- `views/` - Mustache templates
- `tests/` - automated tests
- `seed/` - database seed script
- `db/` - NeDB database files
