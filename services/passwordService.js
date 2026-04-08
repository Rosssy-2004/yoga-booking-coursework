import crypto from "crypto";

const SALT_LENGTH = 16;
const KEY_LENGTH = 64;
const DIGEST = "sha512";

export function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_LENGTH).toString("hex");
  const hash = crypto
    .scryptSync(password, salt, KEY_LENGTH)
    .toString("hex");

  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedPassword) {
  if (!storedPassword || !storedPassword.includes(":")) {
    return false;
  }

  const [salt, originalHash] = storedPassword.split(":");

  const hashToCompare = crypto
    .scryptSync(password, salt, KEY_LENGTH)
    .toString("hex");

  const originalBuffer = Buffer.from(originalHash, "hex");
  const compareBuffer = Buffer.from(hashToCompare, "hex");

  if (originalBuffer.length !== compareBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(originalBuffer, compareBuffer);
}