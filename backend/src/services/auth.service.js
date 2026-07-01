import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { signToken } from "../config/jwt.js";

const SALT_ROUNDS = 12; // bcrypt cost factor — 12 is the production-safe minimum

/**
 * Register a new user.
 *
 * @param {{ name: string, email: string, password: string }} data
 * @returns {{ user: object, token: string }}
 * @throws {Error} 409 if email already exists
 */
export const registerUser = async ({ name, email, password }) => {
  // Check for duplicate email before hashing (saves CPU on duplicates)
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true }, // select only id — we just need to know if it exists
  });

  if (existing) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  // Hash the password — bcrypt automatically handles salting
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create the user — password is stored hashed, never plain text
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
    // Explicitly omit password from the returned object — never expose the hash
    omit: { password: true },
  });

  // Sign a JWT with the minimal payload needed for auth decisions
  const token = signToken({ id: user.id, email: user.email, role: user.role });

  return { user, token };
};

/**
 * Log in an existing user.
 *
 * @param {{ email: string, password: string }} data
 * @returns {{ user: object, token: string }}
 * @throws {Error} 401 if credentials are invalid
 */
export const loginUser = async ({ email, password }) => {
  // Fetch the user including the password hash for comparison
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // Use a generic message for both "user not found" and "wrong password"
  // — never reveal which one failed (timing-safe with bcrypt.compare)
  const INVALID_CREDENTIALS = "Invalid email or password.";

  if (!user) {
    const error = new Error(INVALID_CREDENTIALS);
    error.statusCode = 401;
    throw error;
  }

  // bcrypt.compare is timing-safe — it always takes the same amount of time
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error(INVALID_CREDENTIALS);
    error.statusCode = 401;
    throw error;
  }

  // Strip password before returning — destructure it out
  const { password: _removed, ...safeUser } = user;

  const token = signToken({ id: safeUser.id, email: safeUser.email, role: safeUser.role });

  return { user: safeUser, token };
};
