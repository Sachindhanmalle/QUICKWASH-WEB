import jwt from 'jsonwebtoken';

/**
 * Reads Bearer token, verifies JWT, attaches req.user (id + role).
 */
export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

/** Only shop_owner or admin */
export function shopOrAdmin(req, res, next) {
  if (!req.user || !['shop_owner', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Shop owner or admin access only' });
  }
  next();
}

export function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }
  next();
}
