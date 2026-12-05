import pool from "../config/db.js";

export async function createInquiriesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sender_phone VARCHAR(30) NOT NULL,
      move_in_date DATE,
      message TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_inquiries_room_id ON inquiries (room_id)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_inquiries_sender_id ON inquiries (sender_id)",
  );
}

export async function createInquiry({
  roomId,
  senderId,
  senderPhone,
  moveInDate,
  message,
}) {
  const result = await pool.query(
    `INSERT INTO inquiries (room_id, sender_id, sender_phone, move_in_date, message)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [roomId, senderId, senderPhone, moveInDate || null, message],
  );
  return result.rows[0];
}

export async function findReceivedInquiries(ownerId) {
  const result = await pool.query(
    `SELECT
       i.id, i.room_id, i.sender_phone, i.move_in_date,
       i.message, i.created_at,
       r.title AS room_title, r.location AS room_location, r.rent_npr AS room_rent_npr,
       u.name AS sender_name
     FROM inquiries i
     INNER JOIN rooms r ON r.id = i.room_id
     INNER JOIN users u ON u.id = i.sender_id
     WHERE r.owner_id = $1
     ORDER BY i.created_at DESC`,
    [ownerId],
  );
  return result.rows;
}

export async function findSentInquiries(senderId) {
  const result = await pool.query(
    `SELECT
       i.id, i.room_id, i.sender_phone, i.move_in_date,
       i.message, i.created_at,
       r.title AS room_title, r.location AS room_location,
       r.rent_npr AS room_rent_npr, r.is_sample AS room_is_sample
     FROM inquiries i
     INNER JOIN rooms r ON r.id = i.room_id
     WHERE i.sender_id = $1
     ORDER BY i.created_at DESC`,
    [senderId],
  );
  return result.rows;
}
