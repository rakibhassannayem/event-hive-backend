import { RequestHandler } from "express";
import { authService } from "./auth.service";

const signup: RequestHandler = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);

    res.send({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    res.send({
      success: false,
      message: error?.message,
      data: error,
    });
  }
};

export const authController = { signup };
