import jwt from "jsonwebtoken";
import { UserModel } from "../models/userModel.js";
import { hashPassword, verifyPassword } from "./passwordService.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-this";
const COOKIE_NAME = "auth_token";

export function getAuthCookieName() {
  return COOKIE_NAME;
}

export function createAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function registerUser({ name, email, password, role = "student" }) {
  if (!name || !email || !password) {
    throw new Error("Name, email and password are required");
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2) {
    throw new Error("Name must be at least 2 characters");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const existingUser = await UserModel.findByEmail(trimmedEmail);
  if (existingUser) {
    throw new Error("An account with that email already exists");
  }

  const passwordHash = hashPassword(password);

  const user = await UserModel.create({
    name: trimmedName,
    email: trimmedEmail,
    passwordHash,
    role,
  });

  return user;
}

export async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const trimmedEmail = email.trim().toLowerCase();
  const user = await UserModel.findByEmail(trimmedEmail);

  if (!user || !user.passwordHash) {
    throw new Error("Invalid email or password");
  }

  const passwordOk = verifyPassword(password, user.passwordHash);
  if (!passwordOk) {
    throw new Error("Invalid email or password");
  }

  return user;
}

export async function getUserFromToken(token) {
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (!payload?.sub) return null;

    const user = await UserModel.findById(payload.sub);
    return user || null;
  } catch {
    return null;
  }
}