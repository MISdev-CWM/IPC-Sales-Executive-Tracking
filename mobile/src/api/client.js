import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { resolveApiUrl } from './resolveApiUrl.mjs';

const API_URL = resolveApiUrl(
  process.env.EXPO_PUBLIC_API_URL?.trim(),
  Constants.expoConfig?.hostUri,
  Platform.OS,
  __DEV__,
);

export async function send(path, { method = 'GET', body } = {}, accessToken = null) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(`Could not connect to the server at ${API_URL}. Check the API URL and your network connection.`);
  }

  if (response.status === 204) return null;

  const responseText = await response.text();
  let payload = null;
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error('The server returned an invalid response. Please try again later.');
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.error || payload?.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function requestPublic(path, options) {
  return send(path, options);
}
