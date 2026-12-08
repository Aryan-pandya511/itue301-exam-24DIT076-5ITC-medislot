import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function authGuard(request, response, next) {
  try {
    const authorization = request.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return response.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const token = authorization.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return response.status(401).json({ success: false, message: 'User account not found.' });
    }

    request.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return response.status(401).json({ success: false, message: 'Invalid or expired token.' });
    }
    next(error);
  }
}

export function authorize(...allowedRoles) {
  return (request, response, next) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      return response.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.'
      });
    }
    next();
  };
}
