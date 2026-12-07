import AppError from '../utils/AppError.js';

export default function validate(schema) {
  return function validateRequest(request, _response, next) {
    const requestParts = {};
    if (request.body && Object.keys(request.body).length > 0) requestParts.body = request.body;
    if (request.params && Object.keys(request.params).length > 0) requestParts.params = request.params;
    if (request.query && Object.keys(request.query).length > 0) requestParts.query = request.query;

    const result = schema.safeParse(requestParts);

    if (!result.success) {
      return next(new AppError(400, 'Request validation failed', result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))));
    }

    request.validated = result.data;
    return next();
  };
}