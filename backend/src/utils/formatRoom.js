export function formatRoomResponse(room, isAuthenticated) {
  if (!room) {
    return null;
  }
  return {
    ...room,
    demo_label: room.is_sample ? "Demo listing — sample data only" : null,
    contact_phone: isAuthenticated ? room.contact_phone : null,
    contact_note: isAuthenticated ? room.contact_note : null,
    contact_locked: !isAuthenticated,
  };
}
