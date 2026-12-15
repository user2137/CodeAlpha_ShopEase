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

export function validateOrderId(req, _res, next) {
  const { id } = req.params;

  if (!id || typeof id !== 'string' || id.trim().length === 0 || id.length > 128) {
    return next(new AppError('Invalid order ID.', 400));
  }

  if (id.includes('/')) {
    return next(new AppError('Invalid order ID format.', 400));
  }

  next();
}

export function validateCreateOrder(req, _res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(new AppError('Request body must be a JSON object.', 400));
  }

  const forbiddenFields = ['uid', 'userId', 'subtotal', 'shippingFee', 'total', 'status'];
  for (const field of forbiddenFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      return next(
        new AppError(`Field "${field}" cannot be supplied by the client.`, 400)
      );
    }
  }

  const { items, delivery } = body;

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return next(
      new AppError('Order must include between 1 and 50 items.', 400)
    );
  }

  for (const item of items) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.productId !== 'string' ||
      item.productId.trim().length === 0 ||
      item.productId.includes('/')
    ) {
      return next(new AppError('Each order item must have a valid productId.', 400));
    }

    if (
      typeof item.quantity !== 'number' ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      return next(
        new AppError('Each order item quantity must be an integer between 1 and 99.', 400)
      );
    }
  }

  if (!delivery || typeof delivery !== 'object' || Array.isArray(delivery)) {
    return next(new AppError('Delivery details are required.', 400));
  }

  const { fullName, phone, address } = delivery;

  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 80) {
    return next(
      new AppError('Customer full name must be between 2 and 80 characters.', 400)
    );
  }

  if (
    typeof phone !== 'string' ||
    !/^[+\d\s()-]{7,20}$/.test(phone.trim())
  ) {
    return next(
      new AppError('Please provide a valid phone number (7 to 20 characters).', 400)
    );
  }

  if (typeof address !== 'string' || address.trim().length < 5 || address.trim().length > 250) {
    return next(
      new AppError('Delivery address must be between 5 and 250 characters.', 400)
    );
  }

  next();
}
