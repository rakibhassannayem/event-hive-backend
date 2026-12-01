import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelpers";
import { IUser } from "./auth.interface";

const signup = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await passwordHelpers.hashedPassword(password);
  const userRole = role || "attendee";

  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4) RETURNING *
    `,
    [name, email, hashedPassword, userRole],
  );

  delete result.rows[0].password;
  return result.rows[0];
};

const login = async (email: string, password: string) => {
  if (!email || !password) {
    const error = new Error("validation failure");
    error.statusCode = 400;
    throw error;
  }

  const isUserExists = await pool.query(
    "SELECT * From users WHERE email = $1",
    [email],
  );

  const user = isUserExists.rows[0];

  if (!user) {
    const error = new Error("invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const matchPassword = await passwordHelpers.compareHash(
    password,
    user.password,
  );

  if (!matchPassword) {
    const error = new Error("invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwtHelpers.generateToken(jwtPayload);

  delete user.password;
  delete user.created_at;
  delete user.updated_at;
  return { token, user };
};

export const authService = { signup, login };
