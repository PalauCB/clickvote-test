// Seed script to populate the database with 250 countries
import { db } from "./db";
import { countries } from "@shared/schema";
import { COUNTRIES } from "../client/src/lib/countries";

async function seed() {
  console.log("Seeding database with countries...");
  
  try {
    // Insert all countries
    for (const country of COUNTRIES) {
      await db.insert(countries).values({
        id: country.id,
        name: country.name,
        flag: country.flag,
        totalPoints: 0,
        dailyPoints: 0,
        weeklyPoints: 0,
        monthlyPoints: 0,
      }).onConflictDoNothing();
    }
    
    console.log(`✓ Successfully seeded ${COUNTRIES.length} countries`);
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => {
    console.log("Seed completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
