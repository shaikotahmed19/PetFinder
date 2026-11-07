import type { Pet, Settings } from "./model";

export function posterAdvice(
  pet: Pet,
  settings: Settings,
  dimensions?: { width: number; height: number } | null,
) {
  const tips: string[] = [];
  if (dimensions && Math.min(dimensions.width, dimensions.height) < 700)
    tips.push(
      "This photo is small for a printed poster. A larger original may look clearer.",
    );
  if (settings.zoom > 1.8)
    tips.push(
      "Heavy zoom can hide identifying features. Check that the face and markings are visible.",
    );
  if (
    [
      pet.features,
      pet.additional,
      pet.breed,
      pet.size,
      pet.color,
      pet.area,
      pet.city,
      pet.region,
      pet.country,
    ].join(" ").length > 430
  )
    tips.push(
      "There is a lot of text. Shorter descriptions leave more room for a large photo and readable contact details.",
    );
  return tips;
}
