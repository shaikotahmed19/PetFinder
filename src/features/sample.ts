import { emptyPet, type Pet } from "./model";

export const samplePhoto = "/sample-labrador.jpg";
export const samplePet: Pet = {
  ...emptyPet,
  name: "Charlie",
  breed: "Labrador",
  color: "Golden",
  date: "2026-10-30",
  area: "Maple Park",
  city: "Brookfield",
  email: "charlie@example.com",
};
