# Sales Executive Tracking API

Backend for user registration, authentication, user management, and shop management. It uses Node.js, Express, MongoDB Atlas, Mongoose, bcrypt, JWT, and Zod. GPS tracking and seed files are not included.

## Requirements

- Node.js 20 or newer
- MongoDB Atlas cluster and a database user

## Setup

1. From this directory, install dependencies:

   ```sh
   npm install
   ```

2. In MongoDB Atlas, create a database user, allow the deployment host in Network Access, and copy the application's connection string. Replace the username, password, and database name in the URI; URL-encode special characters in credentials.

3. Copy `.env.example` to `.env`. Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and the SMTP settings: `SMTP_HOST`, `SMTP_PORT` (usually `587`), `SMTP_SECURE` (`false` for STARTTLS on port 587, `true` for TLS on port 465), `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` (the sender address). SMTP settings are required for server startup so password reset email delivery is available. Use independently generated random secrets of at least 32 characters for the JWT secrets. Keep `.env` out of source control. For example, generate values locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` and run it separately for each JWT secret.

4. CORS is enabled without credentialed cookies so browser clients can call the API with bearer tokens from any origin. For production, restrict origins at your reverse proxy if your deployment requires an origin allowlist. Mobile clients do not use browser CORS enforcement. Access tokens last 15 minutes, refresh tokens last 30 days, and bcrypt uses 12 rounds.

5. Start the server:

   ```sh
   npm run dev
   ```

   The API listens on `http://localhost:5000` by default. `GET /health` is a liveness check.

6. Create the first Super Admin once using the initial setup endpoint below. The endpoint requires `JWT_ACCESS_SECRET` itself, or an initialization proof derived from it, in the `x-initialization-proof` header. It atomically closes after the first successful creation. Generate the derived proof locally from the backend directory with `node -r dotenv/config -e "const c=require('node:crypto'); process.stdout.write(c.createHmac('sha256', process.env.JWT_ACCESS_SECRET).update('ipc-sales:initial-super-admin:v1').digest('hex'))"`. Treat these values as secrets and do not share them. No seed script or seed file is used.

## Authentication and authorization

Registration is protected by a bearer access token. A Super Admin can register `admin` or `sales_executive`; an Admin can register `sales_executive` only. Sales Executives cannot register users. Initial setup is separately protected by a one-time proof derived from the access-token secret.

Access tokens are short-lived JWTs. Refresh tokens are JWTs whose SHA-256 hashes are stored in MongoDB; refresh rotates and revokes the previous token. Logout revokes the supplied refresh token, or all active refresh tokens for the authenticated user if none is supplied. Clients should store tokens in platform-appropriate secure storage and send access tokens as `Authorization: Bearer <token>`.

Forgot-password requests send a single-use 10-digit OTP to the account email address. OTPs expire after 30 minutes and are stored as keyed hashes. The request response is the same whether or not an account exists for the email. Resetting a password revokes the user's active refresh tokens; existing access tokens remain valid until their short expiry.

Admins can list and manage Sales Executives across the organization. Users can read their own profile; Super Admins can access all user records. Only Super Admins can delete users. Profile updates accept only personal fields and cannot change roles, status, or creator.

Admins and Super Admins can create, list, update, and delete shops. Each shop has a name, latitude, longitude, and address. Coordinates are decimal degrees; latitude must be between -90 and 90, and longitude between -180 and 180.

## API

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/initial-superadmin` | One-time initialization proof |
| POST | `/api/auth/register` | Super Admin or Admin |
| POST | `/api/auth/login` | Public, rate limited |
| POST | `/api/auth/forgot-password` | Public, rate limited |
| POST | `/api/auth/reset-password` | Public, rate limited |
| POST | `/api/auth/refresh-token` | Refresh token, rate limited |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/users` | Super Admin or Admin; supports `page`, `limit`, `search`, `role`, `status` |
| GET | `/api/users/profile` | Authenticated |
| GET | `/api/users/:id` | Self, scoped Admin, or Super Admin |
| PUT | `/api/users/:id` | Self, scoped Admin, or Super Admin |
| PATCH | `/api/users/:id/status` | Admin or Super Admin within scope |
| DELETE | `/api/users/:id` | Super Admin |
| GET | `/api/shops` | Admin or Super Admin |
| POST | `/api/shops` | Admin or Super Admin |
| PUT | `/api/shops/:id` | Admin or Super Admin |
| DELETE | `/api/shops/:id` | Admin or Super Admin |

`search` matches full name and Employee ID. `status` is `true` or `false`. User list responses include `users` and `pagination`.

## Sample requests

Bootstrap the initial account:

```http
POST /api/auth/initial-superadmin
x-initialization-proof: <JWT_ACCESS_SECRET-or-derived-proof>
Content-Type: application/json

{
  "fullName": "System Owner",
  "employeeId": "OWNER-001",
  "email": "owner@example.com",
  "mobileNumber": "+15551234567",
  "password": "replace-with-a-unique-password"
}
```

Login using an Employee ID or email:

```http
POST /api/auth/login
Content-Type: application/json

{ "identifier": "OWNER-001", "password": "replace-with-a-unique-password" }
```

Request a password reset email:

```http
POST /api/auth/forgot-password
Content-Type: application/json

{ "email": "owner@example.com" }
```

The endpoint responds with `202 Accepted` and a generic message for all valid requests. To complete the reset, submit the 10-digit OTP from the email in the `token` field, along with a new password:

```http
POST /api/auth/reset-password
Content-Type: application/json

{ "token": "0123456789", "password": "replace-with-a-unique-password" }
```

Successful reset returns `204 No Content`. Expired, invalid, or previously used tokens return `400`.

Successful login returns `accessToken`, `refreshToken`, `tokenType`, and a sanitized `user` object. Never log or expose either token or the initialization proof.

Example login response:

```json
{
   "accessToken": "<short-lived-access-jwt>",
   "refreshToken": "<rotating-refresh-jwt>",
   "tokenType": "Bearer",
   "user": {
      "_id": "674a00000000000000000001",
      "fullName": "System Owner",
      "employeeId": "OWNER-001",
      "email": "owner@example.com",
      "mobileNumber": "+15551234567",
      "role": "super_admin",
      "status": true,
      "createdBy": null,
      "createdAt": "2026-01-15T10:00:00.000Z",
      "updatedAt": "2026-01-15T10:00:00.000Z"
   }
}
```

Example paginated user-list response:

```json
{
   "users": [
      {
         "_id": "674a00000000000000000002",
         "fullName": "Alex Morgan",
         "employeeId": "SE-1001",
         "email": "alex@example.com",
         "mobileNumber": "+15551234568",
         "role": "sales_executive",
         "status": true,
         "createdBy": "674a00000000000000000001",
         "createdAt": "2026-01-15T10:05:00.000Z",
         "updatedAt": "2026-01-15T10:05:00.000Z"
      }
   ],
   "pagination": { "page": 1, "limit": 20, "total": 1, "pages": 1 }
}
```

## Testing

```sh
npm test
npm run check
```

