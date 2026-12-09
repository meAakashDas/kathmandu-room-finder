import { api } from "./client";

export function fetchSavedRooms() {
  return api("/saved");
}

export function saveRoom(roomId) {
  return api(`/saved/${roomId}`, { method: "POST" });
}

export function unsaveRoom(roomId) {
  return api(`/saved/${roomId}`, { method: "DELETE" });
}
