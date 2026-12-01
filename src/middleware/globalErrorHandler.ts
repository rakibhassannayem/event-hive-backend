import { Request, Response, NextFunction } from "express";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = err.statusCode ?? 500;
  let message = err.message ?? "Internal Server Error!";

  if (err.code === "23505") {
    statusCode = 409;
    message = "email already registered";
  }

  if (err.code === "23502" || err.code === "23514") {
    statusCode = 400;
    message = "validation failure";
  }

  res.status(statusCode).send({
    success: false,
    message,
  });
};

export default globalErrorHandler;
