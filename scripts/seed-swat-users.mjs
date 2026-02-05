import { drizzle } from "drizzle-orm/mysql2";
import { createHash } from "crypto";

function hashPassword(password) {
  return createHash("sha256").update(password).digest("hex");
}

async function seedSwatUsers() {
  const db = drizzle(process.env.DATABASE_URL);

  const swatUsers = [
    {
      username: "alice.reviewer",
      password: "SaferAI2026!",
      fullName: "Alice Reviewer",
      email: "alice.reviewer@company.com",
    },
    {
      username: "bob.swat",
      password: "SaferAI2026!",
      fullName: "Bob SWAT",
      email: "bob.swat@company.com",
    },
    {
      username: "charlie.security",
      password: "SaferAI2026!",
      fullName: "Charlie Security",
      email: "charlie.security@company.com",
    },
  ];

  console.log("Creating SWAT user accounts...\n");

  for (const user of swatUsers) {
    const passwordHash = hashPassword(user.password);
    
    try {
      await db.execute(`
        INSERT INTO swatUsers (username, passwordHash, fullName, email, isActive)
        VALUES (?, ?, ?, ?, true)
      `, [user.username, passwordHash, user.fullName, user.email]);
      
      console.log(`✓ Created: ${user.username} (${user.fullName})`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Password: ${user.password}\n`);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        console.log(`⚠ Skipped: ${user.username} (already exists)\n`);
      } else {
        console.error(`✗ Error creating ${user.username}:`, error.message);
      }
    }
  }

  console.log("\n✅ SWAT user seeding complete!");
  console.log("\nDefault credentials:");
  console.log("Username: alice.reviewer | Password: SaferAI2026!");
  console.log("Username: bob.swat | Password: SaferAI2026!");
  console.log("Username: charlie.security | Password: SaferAI2026!");
  
  process.exit(0);
}

seedSwatUsers().catch((error) => {
  console.error("Failed to seed SWAT users:", error);
  process.exit(1);
});
