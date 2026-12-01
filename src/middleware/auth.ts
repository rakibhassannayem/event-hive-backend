import { RequestHandler, Request, Response, NextFunction } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import { JwtPayload } from "jsonwebtoken";

const verifyToken: RequestHandler = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      success: false,
      message: "missing token",
    });
  }

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : authorization?.trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized Access!",
    });
  }

  try {
    const decoded = jwtHelpers.verifyToken(token as string);

    req.user = decoded as JwtPayload;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "missing/invalid token",
    });
  }
};

const authorizedRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "caller is not an organizer",
      });
    }
    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
