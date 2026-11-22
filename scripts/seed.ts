import { sampleSeedData } from "../src/lib/db/seed";
import mongoose from "mongoose";

async function runSeed() {
  console.log("Seeding FreelanceFlow database...");
  try {
    const result = await sampleSeedData();
    console.log("Database seeded successfully!");
    console.log(`- Clients: ${result.clients}`);
    console.log(`- Projects: ${result.projects}`);
    console.log(`- Tasks: ${result.tasks}`);
    console.log(`- Deliverables: ${result.deliverables}`);
    console.log(`- Payments: ${result.payments}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding database:", err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();

