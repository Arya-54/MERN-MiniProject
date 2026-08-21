import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/errors.js';

export async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw new AppError('Invalid session', 401, 'UNAUTHORIZED');
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
    }
    next(err);
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') {
    return next(new AppError('Admin access required', 403, 'FORBIDDEN'));
  }
  next();
}

export function validate(schema) {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse({ ...req.body, ...req.query, ...req.params });
      if (req.body && Object.keys(req.body).length) req.body = parsed;
      req.validated = parsed;
      next();
    } catch (err) {
      const message = err.issues?.[0]?.message || 'Validation failed';
      next(new AppError(message, 400, 'VALIDATION_ERROR'));
    }
  };
}

export async function auditLog(req, action, resource, resourceId, metadata = {}) {
  try {
    const { AuditLog } = await import('../models/AuditLog.js');
    await AuditLog.create({
      userId: req.user?._id,
      action,
      resource,
      resourceId,
      ip: req.ip,
      metadata,
    });
  } catch {
    /* non-blocking */
  }
}
