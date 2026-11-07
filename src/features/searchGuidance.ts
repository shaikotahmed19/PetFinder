import type { Pet } from "./model";
import { checklist } from "./content";

export type SearchStep = readonly [string, string, string];
export function searchSteps(pet: Pet): readonly SearchStep[] {
  if (pet.notice === "reunited")
    return [
      [
        "reunited-update",
        "Update earlier reports",
        "Tell the groups, veterinary clinics and shelters you contacted that your pet is back home.",
      ],
      [
        "reunited-remove",
        "Remove old missing-pet notices",
        "Take down printed posters and update online posts so people know the search has ended.",
      ],
      [
        "reunited-check",
        "Review identification details",
        "Check tags and microchip registration, if applicable. Ask a veterinarian for advice if your pet seems unwell or injured.",
      ],
      [
        "reunited-thanks",
        "Thank the people who helped",
        "Share a thank-you card if you wish. It does not include earlier contact or location details.",
      ],
    ];
  if (pet.notice === "found")
    return [
      [
        "found-safety",
        "Start with safety",
        "Keep a safe distance from a frightened or injured animal. Contact a local veterinarian, rescue organisation or animal service for guidance; do not put yourself at risk.",
      ],
      [
        "found-local",
        "Ask nearby and check existing reports",
        "Ask neighbors and nearby businesses, and check local lost-pet groups. The owner may already be searching close by.",
      ],
      [
        "found-chip",
        "Ask about an identification check",
        "If safe and appropriate, ask a veterinarian or animal service to check tags or scan for a microchip. Do not publish the chip number.",
      ],
      [
        "found-report",
        "Contact local animal services",
        "Ask where to report a found animal and what local requirements apply. Procedures differ by location.",
      ],
      [
        "found-share",
        "Share a found-pet notice",
        "Use a clear photo and general area. Keep a few identifying details private so you can verify an owner.",
      ],
      [
        "found-proof",
        "Verify anyone claiming ownership",
        "Ask for earlier photos, veterinary records or details you did not publish. Arrange any handover safely; seek local professional guidance if uncertain.",
      ],
      [
        "found-close",
        "Update the notice after a safe handover",
        "Tell everyone helping when the owner has been verified and the animal has been reunited.",
      ],
    ];
  return checklist.map((step): SearchStep =>
    step[0] === "nearby"
      ? [
          step[0],
          pet.type === "Cat"
            ? "Check inside and close hiding places first"
            : "Start close to the last-seen location",
          pet.type === "Cat"
            ? "Check cupboards, behind furniture, sheds and garages. Ask neighbors to check enclosed spaces; a hiding cat may be difficult to see. Search calmly and safely."
            : pet.type === "Dog"
              ? "Search the home and nearby area, carrying a recent photo. Ask neighbors to check enclosed spaces. Do not chase a frightened dog or enter traffic."
              : "Check the home and nearby area safely. For species-specific handling or search advice, contact a veterinarian or suitable local rescue organisation.",
        ]
      : step,
  );
}
export const guidanceSources = [
  {
    title: "ASPCA: finding a lost pet",
    url: "https://www.aspca.org/pet-care/general-pet-care/finding-lost-pet",
    scope: "General lost-pet guidance; US-based organisation",
  },
  {
    title: "City of Sacramento: found-pet guidance",
    url: "https://www.cityofsacramento.gov/community-development/animal-care/lost-and-found/found-pet-tips",
    scope: "Found-pet guidance; local procedures apply to Sacramento, US",
  },
  {
    title: "RSPCA: lost-pet phone scams",
    url: "https://www.rspca.org.uk/getinvolved/donate/advice/phonescams",
    scope: "Scam awareness; UK-based organisation",
  },
] as const;
