import { api } from "./client";

export function fetchRoomOptions() {
  return api("/rooms/options");
}

export function fetchRooms(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      if (value.length > 0) {
        query.set(key, value.join(","));
      }
      return;
    }
    query.set(key, String(value));
  });
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return api(`/rooms${suffix}`);
}

export function fetchRoomById(id) {
  return api(`/rooms/${id}`);
}

export function fetchMyRooms() {
  return api("/rooms/mine");
}

export function createRoom(payload) {
  return api("/rooms", { method: "POST", body: payload });
}

export function updateRoom(id, payload) {
  return api(`/rooms/${id}`, { method: "PUT", body: payload });
}

export function updateRoomAvailability(id, payload) {
  return api(`/rooms/${id}/availability`, { method: "PATCH", body: payload });
}

export function deleteRoom(id) {
  return api(`/rooms/${id}`, { method: "DELETE" });
}
