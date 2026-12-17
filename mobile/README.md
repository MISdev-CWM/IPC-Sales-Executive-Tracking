# IPC Sales mobile app

Expo and React Native app for IPC Sales executives. The app currently supports sign-in, password-reset email requests, token refresh, secure session storage, and profile viewing/editing through the existing API.

## Requirements

- Node.js 20 or newer
- Expo Go or an Android/iOS development environment
- The backend running and reachable from the device

## Run locally

```sh
npm install
Copy-Item .env.example .env
npm start
```

During development, the app uses Expo's LAN host to replace a local `localhost` API URL when available, so a phone on the same network can reach the backend. If you're using Expo Tunnel or a different API host, set `EXPO_PUBLIC_API_URL` in `.env` to an address reachable from the device. Standard Android emulators use `10.0.2.2` when Expo's LAN host isn't available.

The app uses Expo SecureStore for access and refresh tokens. Use HTTPS for deployed API environments.

## Current API scope

The backend currently provides authentication and account profile endpoints for sales executives. Shop visit/check-in tracking is not implemented in the API, so the app does not collect location or display fabricated visit activity.
