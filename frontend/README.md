# Nexoria frontend

The Nexoria frontend uses React, Vite, React Router, Tailwind CSS, and TanStack
Query. Backend requests use the session cookie and are sent with
`credentials: "include"`; GitHub access tokens are not stored by the frontend.

## Development

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to the Spring Boot API
origin when it differs from the frontend origin. This value is a public API
origin, not a place for backend secrets.

GitHub OAuth starts at `/oauth2/authorization/github`. After the backend
redirects to `/auth/callback`, the frontend verifies the session through
`GET /api/auth/me`. Signing out sends `POST /api/auth/logout` and includes the
`X-XSRF-TOKEN` header when the backend exposes the standard `XSRF-TOKEN` cookie.

## Checks

```sh
npm run lint
npm run build
```
