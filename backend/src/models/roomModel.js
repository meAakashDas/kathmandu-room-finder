import pool from "../config/db.js";

export async function createRoomsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rooms (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(140) NOT NULL,
      rent_npr INTEGER NOT NULL CHECK (rent_npr > 0),
      location VARCHAR(80) NOT NULL,
      landmark VARCHAR(140) NOT NULL DEFAULT '',
      room_type VARCHAR(40) NOT NULL
        CHECK (room_type IN ('Single Room', 'Shared Room', '1BHK Flat', '2BHK Flat', 'Hostel / PG')),
      availability VARCHAR(20) NOT NULL DEFAULT 'Available'
        CHECK (availability IN ('Available', 'Occupied')),
      available_from DATE,
      description TEXT NOT NULL,
      amenities TEXT[] NOT NULL DEFAULT '{}',
      image_url TEXT NOT NULL DEFAULT '',
      contact_phone VARCHAR(30) NOT NULL,
      contact_note VARCHAR(200) NOT NULL DEFAULT '',
      contact_name VARCHAR(100) NOT NULL DEFAULT '',
      is_sample BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT rooms_owner_required_for_real CHECK (is_sample = TRUE OR owner_id IS NOT NULL)
    )
  `);

  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_rooms_location ON rooms (location)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_rooms_room_type ON rooms (room_type)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_rooms_availability ON rooms (availability)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_rooms_rent_npr ON rooms (rent_npr)",
  );
  await pool.query(
    "CREATE INDEX IF NOT EXISTS idx_rooms_owner_id ON rooms (owner_id)",
  );
}

export async function countRooms() {
  const result = await pool.query("SELECT COUNT(*)::int AS total FROM rooms");
  return result.rows[0].total;
}

export async function insertRoom(room) {
  const result = await pool.query(
    `INSERT INTO rooms (
      owner_id, title, rent_npr, location, landmark, room_type,
      availability, available_from, description, amenities,
      image_url, contact_phone, contact_note, contact_name, is_sample
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    RETURNING *`,
    [
      room.owner_id ?? null,
      room.title,
      room.rent_npr,
      room.location,
      room.landmark ?? "",
      room.room_type,
      room.availability ?? "Available",
      room.available_from || null,
      room.description,
      room.amenities ?? [],
      room.image_url ?? "",
      room.contact_phone,
      room.contact_note ?? "",
      room.contact_name ?? "",
      Boolean(room.is_sample),
    ],
  );
  return result.rows[0];
}

export async function findRooms(filters, currentUserId = null) {
  const conditions = [];
  const values = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    const idx = values.length;
    conditions.push(
      `(r.title ILIKE $${idx} OR r.location ILIKE $${idx} OR r.landmark ILIKE $${idx} OR r.description ILIKE $${idx})`,
    );
  }

  if (filters.location) {
    values.push(filters.location);
    conditions.push(`r.location = $${values.length}`);
  }

  if (filters.roomType) {
    values.push(filters.roomType);
    conditions.push(`r.room_type = $${values.length}`);
  }

  if (filters.availability) {
    values.push(filters.availability);
    conditions.push(`r.availability = $${values.length}`);
  }

  if (filters.availableBefore) {
    values.push(filters.availableBefore);
    conditions.push(
      `(r.available_from IS NULL OR r.available_from <= $${values.length})`,
    );
  }

  if (filters.minRent !== undefined) {
    values.push(filters.minRent);
    conditions.push(`r.rent_npr >= $${values.length}`);
  }

  if (filters.maxRent !== undefined) {
    values.push(filters.maxRent);
    conditions.push(`r.rent_npr <= $${values.length}`);
  }

  if (filters.amenities && filters.amenities.length > 0) {
    values.push(filters.amenities);
    conditions.push(`r.amenities @> $${values.length}::text[]`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM rooms r ${whereClause}`,
    values,
  );
  const total = countResult.rows[0].total;

  const dataValues = [...values];
  let savedSelect = "FALSE AS is_saved";
  let savedJoin = "";

  if (currentUserId) {
    dataValues.push(currentUserId);
    const userIdx = dataValues.length;
    savedSelect = "(s.id IS NOT NULL) AS is_saved";
    savedJoin = `LEFT JOIN saved_rooms s ON s.room_id = r.id AND s.user_id = $${userIdx}`;
  }

  dataValues.push(filters.limit);
  const limitIdx = dataValues.length;
  dataValues.push(filters.offset);
  const offsetIdx = dataValues.length;

  const result = await pool.query(
    `SELECT
       r.id, r.owner_id, r.title, r.rent_npr, r.location, r.landmark,
       r.room_type, r.availability, r.available_from, r.description,
       r.amenities, r.image_url, r.contact_phone, r.contact_note,
       r.contact_name, r.is_sample, r.created_at, r.updated_at,
       COALESCE(u.name, NULLIF(r.contact_name, ''), 'Sample Lister (Demo)') AS owner_name,
       ${savedSelect}
     FROM rooms r
     LEFT JOIN users u ON u.id = r.owner_id
     ${savedJoin}
     ${whereClause}
     ORDER BY (r.availability = 'Available') DESC, r.created_at DESC, r.id DESC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    dataValues,
  );

  return { rows: result.rows, total };
}

export async function findRoomById(id, currentUserId = null) {
  const values = [id];
  let savedSelect = "FALSE AS is_saved";
  let savedJoin = "";

  if (currentUserId) {
    values.push(currentUserId);
    savedSelect = "(s.id IS NOT NULL) AS is_saved";
    savedJoin = "LEFT JOIN saved_rooms s ON s.room_id = r.id AND s.user_id = $2";
  }

  const result = await pool.query(
    `SELECT
       r.id, r.owner_id, r.title, r.rent_npr, r.location, r.landmark,
       r.room_type, r.availability, r.available_from, r.description,
       r.amenities, r.image_url, r.contact_phone, r.contact_note,
       r.contact_name, r.is_sample, r.created_at, r.updated_at,
       COALESCE(u.name, NULLIF(r.contact_name, ''), 'Sample Lister (Demo)') AS owner_name,
       ${savedSelect}
     FROM rooms r
     LEFT JOIN users u ON u.id = r.owner_id
     ${savedJoin}
     WHERE r.id = $1`,
    values,
  );
  return result.rows[0];
}

export async function findRoomsByOwner(ownerId) {
  const result = await pool.query(
    `SELECT
       r.id, r.owner_id, r.title, r.rent_npr, r.location, r.landmark,
       r.room_type, r.availability, r.available_from, r.description,
       r.amenities, r.image_url, r.contact_phone, r.contact_note,
       r.contact_name, r.is_sample, r.created_at, r.updated_at,
       u.name AS owner_name,
       FALSE AS is_saved,
       COUNT(i.id)::int AS inquiry_count
     FROM rooms r
     LEFT JOIN users u ON u.id = r.owner_id
     LEFT JOIN inquiries i ON i.room_id = r.id
     WHERE r.owner_id = $1
     GROUP BY r.id, u.name
     ORDER BY r.created_at DESC, r.id DESC`,
    [ownerId],
  );
  return result.rows;
}

export async function updateRoomById(id, room) {
  const result = await pool.query(
    `UPDATE rooms
     SET title = $1,
         rent_npr = $2,
         location = $3,
         landmark = $4,
         room_type = $5,
         availability = $6,
         available_from = $7,
         description = $8,
         amenities = $9,
         image_url = $10,
         contact_phone = $11,
         contact_note = $12,
         contact_name = $13,
         updated_at = NOW()
     WHERE id = $14
     RETURNING *`,
    [
      room.title,
      room.rent_npr,
      room.location,
      room.landmark ?? "",
      room.room_type,
      room.availability,
      room.available_from || null,
      room.description,
      room.amenities ?? [],
      room.image_url ?? "",
      room.contact_phone,
      room.contact_note ?? "",
      room.contact_name ?? "",
      id,
    ],
  );
  return result.rows[0];
}

export async function updateRoomAvailabilityById(
  id,
  availability,
  availableFrom,
) {
  const result = await pool.query(
    `UPDATE rooms
     SET availability = $1,
         available_from = COALESCE($2, available_from),
         updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [availability, availableFrom, id],
  );
  return result.rows[0];
}

export async function deleteRoomById(id) {
  const result = await pool.query(
    "DELETE FROM rooms WHERE id = $1 RETURNING id, title",
    [id],
  );
  return result.rows[0];
}
