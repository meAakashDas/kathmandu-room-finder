import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const isProduction = process.env.NODE_ENV === "production";

const baseOptions = {
  httpOnly: true,
  sameSite: process.env.COOKIE_SAME_SITE || (isProduction ? "none" : "lax"),
  secure: isProduction,
};

export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

export const clearCookieOptions = baseOptions;

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
  }
  return process.env.JWT_SECRET;
}

export function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || "1d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
