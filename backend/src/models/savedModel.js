import pool from "../config/db.js";

export async function createSavedRoomsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS saved_rooms (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, room_id)
    )
  `);

  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_saved_rooms_user_id ON saved_rooms (user_id)",
  );
}

export async function findSavedRoomsByUser(userId) {
  const result = await pool.query(
    `SELECT
       r.id, r.owner_id, r.title, r.rent_npr, r.location, r.landmark,
       r.room_type, r.availability, r.available_from, r.description,
       r.amenities, r.image_url, r.contact_phone, r.contact_note,
       r.contact_name, r.is_sample, r.created_at, r.updated_at,
       COALESCE(u.name, NULLIF(r.contact_name, ''), 'Sample Lister (Demo)') AS owner_name,
       TRUE AS is_saved,
       sr.created_at AS saved_at
     FROM saved_rooms sr
     INNER JOIN rooms r ON r.id = sr.room_id
     LEFT JOIN users u ON u.id = r.owner_id
     WHERE sr.user_id = $1
     ORDER BY sr.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function saveRoomForUser(userId, roomId) {
  await pool.query(
    `INSERT INTO saved_rooms (user_id, room_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, room_id) DO NOTHING`,
    [userId, roomId],
  );
}

export async function removeSavedRoomForUser(userId, roomId) {
  const result = await pool.query(
    "DELETE FROM saved_rooms WHERE user_id = $1 AND room_id = $2 RETURNING id",
    [userId, roomId],
  );
  return result.rowCount > 0;
}
