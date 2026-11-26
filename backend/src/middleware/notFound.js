import { AppError } from "../utils/AppError.js";

export function notFound(req, res, next) {
  throw new AppError("Route not found", 404);
}
