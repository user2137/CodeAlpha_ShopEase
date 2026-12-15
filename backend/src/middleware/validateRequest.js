import { AppError } from './errorHandler.js';

const ALLOWED_CATEGORIES = new Set([
  'All',
  'Electronics',
  'Fashion',
  'Home & Living',
  'Accessories',
]);

export function validateProductQuery(req, _res, next) {
  const { category, search } = req.query;

  if (category !== undefined) {
    if (typeof category !== 'string' || !ALLOWED_CATEGORIES.has(category)) {
      return next(
        new AppError(
          `Invalid category. Allowed values: ${Array.from(ALLOWED_CATEGORIES).join(', ')}`,
          400
        )
      );
    }
  }

  if (search !== undefined) {
    if (typeof search !== 'string' || search.length > 100) {
      return next(
        new AppError('Search query must be a string of at most 100 characters.', 400)
      );
    }
  }

  next();
}

export function validateProductId(req, _res, next) {
  const { id } = req.params;

  if (!id || typeof id !== 'string' || id.trim().length === 0 || id.length > 128) {
    return next(new AppError('Invalid product ID.', 400));
  }

  if (id.includes('/')) {
    return next(new AppError('Invalid product ID format.', 400));
  }

  next();
}

export function validateUserProfileUpdate(req, _res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('Request body must be a JSON object.', 400));
  }

  // Reject any attempt to supply protected or sensitive fields from the client
  const forbiddenFields = ['uid', 'id', 'userId', 'role', 'password', 'email'];
  for (const field of forbiddenFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      return next(
        new AppError(`Field "${field}" cannot be modified by the client.`, 400)
      );
    }
  }

  if (body.displayName !== undefined) {
    if (
      typeof body.displayName !== 'string' ||
      body.displayName.trim().length < 2 ||
      body.displayName.trim().length > 60
    ) {
      return next(
        new AppError('displayName must be between 2 and 60 characters.', 400)
      );
    }
  }

  next();
}
