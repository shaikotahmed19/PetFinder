import type { Pet, Settings } from "./model";
import { posterDesign } from "./posterDesigns";
export function posterAccent(p: Pet, s: Settings) {
  if (s.template !== "urgent") return posterDesign(s.template).accent;
  return p.notice === "reunited"
    ? "#36715b"
    : p.notice === "found"
      ? "#285c79"
      : "#b83e2f";
}
export function noticeHeading(p: Pet) {
  return p.notice === "found"
    ? "FOUND PET"
    : p.notice === "reunited"
      ? "BACK HOME"
      : "MISSING PET";
}
export function filePrefix(p: Pet) {
  return p.notice === "found"
    ? "found-pet"
    : p.notice === "reunited"
      ? "reunited-pet"
      : "missing-pet";
}
export function posterData(p: Pet) {
  return {
    name:
      p.name || (p.notice === "found" ? `Found ${p.type.toLowerCase()}` : ""),
    description: [p.color, p.breed || p.type, p.size]
      .filter(Boolean)
      .join(" · "),
    location: [p.area, p.city, p.region, p.country].filter(Boolean).join(", "),
    date: p.date
      ? new Date(p.date + "T12:00:00").toLocaleDateString("en", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }) + (p.time ? ` at approximately ${p.time}` : "")
      : "Date not entered",
    features: p.features,
    additional: p.additional,
    contacts: (p.notice === "reunited"
      ? []
      : [
          p.publishName ? p.contactName : "",
          p.publishEmail ? p.email : "",
          p.publishPhone ? p.phone : "",
        ]
    ).filter(Boolean),
  };
}
export function contactAction(p: Pet) {
  if (p.notice === "reunited") return "";
  return p.preferred === "phone" && p.publishPhone && p.phone
    ? `tel:${p.phone.replace(/[^+\d]/g, "")}`
    : p.publishEmail && p.email
      ? `mailto:${p.email}?subject=${encodeURIComponent("Sighting of " + p.name)}`
      : "";
}
export function caption(p: Pet) {
  const d = posterData(p);
  if (p.notice === "reunited")
    return `${d.name} is back home!\n\nThank you to everyone who shared, searched, and helped. Please update or remove earlier missing-pet posts and posters.\n${d.additional ? "\n" + d.additional + "\n" : ""}\n#Reunited #PetsBackHome`;
  const hashtag = p.type === "Other" ? "Pet" : p.type.replace(/\s+/g, "");
  if (p.notice === "found")
    return `FOUND ${p.type.toUpperCase()}${p.name ? ": " + p.name : ""}\n\nFound near: ${d.location}\n${d.date}\n\n${d.description}. ${d.features}${d.additional ? "\n" + d.additional : ""}\n\nIs this your pet? Contact ${d.contacts.join(" or ")}. Please be prepared to provide proof of ownership.\nPlease share with your local community.\n\n#FoundPet #Found${hashtag}`;
  return `MISSING ${p.type.toUpperCase()}: ${d.name}\n\nLast seen: ${d.location}\n${d.date}\n\n${d.description}. ${d.features}${d.additional ? "\n" + d.additional : ""}\n\nIf you see ${d.name}, please do not chase. Note the location and contact ${d.contacts.join(" or ")}.\nPlease share with your local community. Thank you for helping bring ${d.name} home.\n\n#MissingPet #Lost${hashtag}`;
}
export const checklist = [
  [
    "nearby",
    "Start close to the last-seen location",
    "Check quiet hiding places, garages, sheds, and under cars. Bring a familiar item and search safely.",
  ],
  [
    "neighbors",
    "Let your neighbors know",
    "Ask neighbors and local businesses to check enclosed spaces and review cameras if available.",
  ],
  [
    "shelters",
    "Contact local animal shelters",
    "Report your pet missing. Send a clear photo and check back regularly, including nearby areas.",
  ],
  [
    "vets",
    "Call nearby veterinary clinics",
    "Leave your contact details and a description in case someone brings your pet in.",
  ],
  [
    "microchip",
    "Notify the microchip registry",
    "If your pet is chipped, report them missing and confirm your contact details are current. Keep the chip number private.",
  ],
  [
    "share",
    "Put your community to work",
    "Share your poster in local groups and ask permission before putting printed posters up.",
  ],
  [
    "resources",
    "Check local lost-and-found resources",
    "Look through local pet groups, shelter listings, and community noticeboards regularly.",
  ],
  [
    "sightings",
    "Keep a record of sightings",
    "Write down the time, location, and details. Ask for a photo when it is safe to take one.",
  ],
  [
    "scams",
    "Be alert to recovery scams",
    "Ask for proof of a sighting. Never share verification codes or send money to someone demanding payment.",
  ],
] as const;
export function toggleChecked(items: string[], id: string) {
  return items.includes(id) ? items.filter((x) => x !== id) : [...items, id];
}
