import { api } from "./client";

export function sendInquiry(payload) {
  return api("/inquiries", { method: "POST", body: payload });
}

export function fetchReceivedInquiries() {
  return api("/inquiries/received");
}

export function fetchSentInquiries() {
  return api("/inquiries/sent");
}
