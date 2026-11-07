import type { Pet } from "./model";

export function posterWords(p: Pet) {
  const found = p.notice === "found",
    reunited = p.notice === "reunited";
  return {
    heading: reunited ? "BACK HOME" : found ? "FOUND PET" : "MISSING PET",
    location: found ? "Found near" : "Last seen",
    safe: "Safe at home. Thank you for helping.",
    contact: reunited
      ? "A COMMUNITY THAT CARES. THANK YOU."
      : found
        ? "IS THIS YOUR PET? PLEASE GET IN TOUCH."
        : "SEEN THEM? PLEASE GET IN TOUCH.",
    footer: reunited
      ? "Please update earlier posts and remove missing-pet posters."
      : found
        ? "Please provide proof of ownership when getting in touch."
        : "Please do not chase. Note the location and contact the owner.",
    qr: p.preferred === "phone" ? "Scan to call" : "Scan to email",
  };
}
