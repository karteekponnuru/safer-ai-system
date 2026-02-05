import { eq } from "drizzle-orm";
import { swatUsers } from "../drizzle/schema";
import { getDb } from "./db";
import { createHash } from "crypto";

/**
 * Simple password hashing using SHA-256
 * For production, use bcrypt or argon2
 */
export function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

/**
 * Verify password against stored hash
 */
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

/**
 * Authenticate SWAT user with username and password
 */
export async function authenticateSwatUser(username: string, password: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db
    .select()
    .from(swatUsers)
    .where(eq(swatUsers.username, username))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const user = result[0];

  if (!user.isActive) {
    return null;
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return null;
  }

  // Update last login time
  await db
    .update(swatUsers)
    .set({ lastLoginAt: new Date() })
    .where(eq(swatUsers.id, user.id));

  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
  };
}

/**
 * Get SWAT user by ID
 */
export async function getSwatUserById(id: number) {
  const db = await getDb();
  if (!db) {
    return null;
  }

  const result = await db
    .select()
    .from(swatUsers)
    .where(eq(swatUsers.id, id))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const user = result[0];

  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
  };
}

/**
 * Create initial SWAT user accounts
 * Call this once to seed the database
 */
export async function createSwatUser(
  username: string,
  password: string,
  fullName: string,
  email: string
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const passwordHash = hashPassword(password);

  await db.insert(swatUsers).values({
    username,
    passwordHash,
    fullName,
    email,
    isActive: true,
  });

  return { success: true };
}
