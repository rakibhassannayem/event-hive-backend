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
  const isUserExists = await pool.query(
    "SELECT * From users WHERE email = $1",
    [email],
  );

  const user = isUserExists.rows[0];

  if (!user) {
    throw new Error("invalid email or password");
  }

  const matchPassword = await passwordHelpers.compareHash(
    password,
    user.password,
  );

  if (!matchPassword) {
    throw new Error("invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = jwtHelpers.generateToken(jwtPayload);

  delete user.password;
  delete user.created_at;
  delete user.updated_at;
  return { token, user };
};

export const authService = { signup, login };
