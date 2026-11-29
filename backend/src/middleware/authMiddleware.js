import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

function extractToken(req) {
  let token = req.cookies?.[COOKIE_NAME];
  if (
    !token &&
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  return token;
}

export async function protect(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.userId = user.id;
  req.user = user;
  next();
}

export async function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await findById(decoded.id);
    if (user) {
      req.userId = user.id;
      req.user = user;
    }
  } catch {
    req.userId = null;
    req.user = null;
  }
  next();
}

export function requireOwner(req, res, next) {
  if (!req.user || req.user.role !== "owner") {
    throw new AppError("Only listing owners can perform this action", 403);
  }
  next();
}
