import { Request, Response, NextFunction } from "express";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = err.statusCode ?? 500;
  let message = err.message ?? "Internal Server Error!";
  let errDetails = err;
  console.log(err);

  res.status(statusCode).send({
    success: false,
    message,
    data: errDetails,
  });
};

export default globalErrorHandler;
