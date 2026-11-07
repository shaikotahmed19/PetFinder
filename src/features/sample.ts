import { defaultSettings, emptyPet, type Pet } from "./model";

export const samplePhoto = "/sample-retriever.jpg";
export const sampleSettings = { ...defaultSettings, y: 32 };
export const samplePet: Pet = {
  ...emptyPet,
  name: "Charlie",
  breed: "Golden retriever",
  color: "Golden",
  date: "2026-10-30",
  area: "Maple Park",
  city: "Brookfield",
  email: "charlie@example.com",
};
