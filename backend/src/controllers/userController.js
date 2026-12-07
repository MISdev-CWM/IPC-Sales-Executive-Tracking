import * as userService from '../services/userService.js';

export async function listUsers(request, response) {
  response.json(await userService.listUsers(request.user, request.validated.query));
}

export async function getUser(request, response) {
  const user = await userService.getUser(request.user, request.validated.params.id);
  response.json({ user: user.toJSON() });
}

export async function getProfile(request, response) {
  response.json({ user: request.user.toJSON() });
}

export async function updateUser(request, response) {
  const user = await userService.updateUser(request.user, request.validated.params.id, request.validated.body);
  response.json({ user: user.toJSON() });
}

export async function updateStatus(request, response) {
  const user = await userService.updateUserStatus(
    request.user,
    request.validated.params.id,
    request.validated.body.status,
  );
  response.json({ user: user.toJSON() });
}

export async function deleteUser(request, response) {
  await userService.deleteUser(request.user, request.validated.params.id);
  response.status(204).end();
}