import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import {
  countRooms,
  createRoomsTable,
  insertRoom,
} from "../models/roomModel.js";
import { createSavedRoomsTable } from "../models/savedModel.js";
import { createInquiriesTable } from "../models/inquiryModel.js";
import { sampleRooms } from "../data/sampleRooms.js";

async function seedSampleRoomsIfEmpty() {
  const total = await countRooms();
  if (total > 0) {
    return;
  }

  for (const room of sampleRooms) {
    await insertRoom(room);
  }
  console.log(`Seeded ${sampleRooms.length} sample Kathmandu room listings`);
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createRoomsTable();
  await createSavedRoomsTable();
  await createInquiriesTable();
  await seedSampleRoomsIfEmpty();
}
