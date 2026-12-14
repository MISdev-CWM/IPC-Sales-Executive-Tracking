import * as authService from '../services/authService.js';

const sessionPayload = ({ user, accessToken, refreshToken }) => ({
  accessToken,
  refreshToken,
  tokenType: 'Bearer',
  user: user.toJSON(),
});

export async function register(request, response) {
  const user = await authService.registerUser(request.user, request.validated.body);
  response.status(201).json({ user: user.toJSON() });
}

export async function initialSuperAdmin(request, response) {
  const user = await authService.createInitialSuperAdmin(
    request.validated.body,
    request.get('x-initialization-proof'),
  );
  response.status(201).json({ user: user.toJSON() });
}

export async function login(request, response) {
  const result = await authService.login(request.validated.body.identifier, request.validated.body.password);
  response.json(sessionPayload(result));
}

export async function forgotPassword(request, response) {
  const result = await authService.requestPasswordReset(request.validated.body.email);
  response.status(202).json(result);
}

export async function resetPassword(request, response) {
  await authService.resetPassword(request.validated.body.token, request.validated.body.password);
  response.status(204).end();
}

export async function refreshToken(request, response) {
  const result = await authService.refreshSession(request.validated.body.refreshToken);
  response.json(sessionPayload(result));
}

export async function logout(request, response) {
  await authService.logout(request.user._id, request.validated.body.refreshToken);
  response.status(204).end();
}