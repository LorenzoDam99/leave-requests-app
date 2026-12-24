# Leave Requests

**English** · [Italiano](README.it.md)

A full-stack web app for managing leave requests. Employees send their requests, managers approve or reject them and check the totals for each person.

![Leave Requests](docs/screenshot.jpg)

## Features

**Employees**

- Register and sign in
- Send a request with category, dates and reason
- Change the dates of a request, or delete it, while it is still pending

**Managers**

- See the requests of all employees, approve them or reject them
- Delete approved requests
- Open a report by employee, filtered by month and year, with the days approved, pending and rejected

![Report](docs/report.jpg)

The interface is in Italian, with a light and a dark theme.

## Built with

| Part | Technologies |
|---|---|
| `frontend/` | Angular 21, PrimeNG, RxJS |
| `backend/` | Node.js, Express 5, TypeScript, Passport, class-validator |
| Database | MongoDB with Mongoose |

Access uses JWTs: a 15-minute access token and a 7-day refresh token, which is replaced every time it is used. The frontend renews the session on its own when the access token expires.

## Run it locally

You need [Node.js](https://nodejs.org/) 22.12 or later and MongoDB running on your computer.

**1. Backend**

```bash
git clone https://github.com/LorenzoDam99/leave-requests-app.git
cd leave-requests-app/backend
npm install
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to a long random string. Then create the categories and start the server:

```bash
npm run seed
npm start
```

**2. Frontend**, in a second terminal

```bash
cd leave-requests-app/frontend
npm install
npm start
```

Open `http://localhost:4200` and register.

**3. A manager account**

The registration page always creates employees. To create a manager, call the API:

```bash
curl -X POST http://localhost:3000/api/utenti/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Giulia","lastName":"Ferri","username":"giulia@example.com","password":"Example-123!","role":"Responsabile"}'
```

## API

| Method | Path | Who | What it does |
|---|---|---|---|
| `POST` | `/api/utenti/register` | Anyone | Creates an account |
| `POST` | `/api/utenti/login` | Anyone | Signs in and returns the tokens |
| `POST` | `/api/utenti/refresh` | Anyone | Renews the tokens |
| `GET` | `/api/users/me` | Signed in | Current user |
| `GET` | `/api/categorie` | Signed in | Categories |
| `GET` | `/api/richieste` | Signed in | Own requests, or all of them for managers |
| `GET` | `/api/richieste/:id` | Owner, managers | One request |
| `POST` | `/api/richieste` | Employees | New request |
| `PUT` | `/api/richieste/:id` | Owner | Changes the dates while pending |
| `DELETE` | `/api/richieste/:id` | Owner, managers | Deletes own pending requests, or approved ones for managers |
| `GET` | `/api/richieste/da-approvare` | Managers | Pending requests |
| `PUT` | `/api/richieste/:id/approva` | Managers | Approves |
| `PUT` | `/api/richieste/:id/rifiuta` | Managers | Rejects |
| `GET` | `/api/richieste/aggregato` | Managers | Report by employee |

## Limits

This started as a practice exam, so it is not ready for real use:

- Anyone who calls the registration API can choose the manager role.
- Days are the difference between the two dates, so a request that starts and ends on the same day counts as 0.
- Some errors, such as a request that does not exist, are returned with status 500.
