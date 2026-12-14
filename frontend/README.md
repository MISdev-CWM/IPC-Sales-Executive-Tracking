# IPC Sales Operations UI

## Requirements

- Node.js 20 or newer
- The backend running at `http://localhost:5000` by default

## Run locally

```sh
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173`. To use another API origin, copy `.env.example` to `.env` and set `VITE_API_URL` to the backend API base URL, such as `https://api.example.com/api`.

The first Super Admin is created through the **Create Super Admin** setup screen. It requires the initialization proof configured in the [backend setup guide](../backend/README.md).

## Production build

```sh
npm run build
npm run preview
```

The interface includes separate Super Admin, Admin, and Sales Executive workspaces. Account actions are also enforced by the backend; the frontend does not grant permissions independently.

Admins and Super Admins can use **Shop management** to create, edit, and delete shops with a name, latitude, longitude, and address. Coordinates are stored as decimal degrees for future map display. The backend enforces access to shop operations.