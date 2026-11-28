import { pool } from "../../config/db";
import { passwordHelpers } from "../../utils/passwordHelpers";
import { IUser } from "./auth.interface";

const signup = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashedPassword = passwordHelpers.hashedPassword(password);
  const userRole = role || 'attendee'

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4) RETURNING id, name, email, role
      `,
    [name, email, hashedPassword, userRole],
  );

  return result.rows[0];
};

export const authService = { signup };
