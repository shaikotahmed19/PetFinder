export const templateIds = [
  "urgent",
  "clean",
  "homeward",
  "little-heart",
  "neighborhood",
  "midnight",
  "golden-hour",
  "paper-ink",
  "hello-friend",
  "coral-call",
] as const;
export type TemplateId = (typeof templateIds)[number];
export type PosterDesign = {
  id: TemplateId;
  name: string;
  note: string;
  mood: string;
  accent: string;
  paper: string;
  ink: string;
  font: "Arial" | "Georgia";
  layout:
    | "banner"
    | "editorial"
    | "soft"
    | "notice"
    | "bold"
    | "sunrise"
    | "frame"
    | "ribbon"
    | "coral";
  centered?: boolean;
};
export const posterDesigns: readonly PosterDesign[] = [
  {
    id: "urgent",
    name: "High visibility",
    note: "A clear, familiar notice that catches the eye from across the street.",
    mood: "Bold & clear",
    accent: "#b83e2f",
    paper: "#ffffff",
    ink: "#163f38",
    font: "Arial",
    layout: "banner",
  },
  {
    id: "clean",
    name: "Clean & minimal",
    note: "Quiet confidence. A simple frame that lets their face do the talking.",
    mood: "Simple & calm",
    accent: "#163f38",
    paper: "#ffffff",
    ink: "#163f38",
    font: "Arial",
    layout: "banner",
  },
  {
    id: "homeward",
    name: "Homeward",
    note: "Warm paper, thoughtful type, and a face worth stopping for.",
    mood: "Warm & heartfelt",
    accent: "#9b4c32",
    paper: "#faf2e6",
    ink: "#3d302a",
    font: "Georgia",
    layout: "editorial",
    centered: true,
  },
  {
    id: "little-heart",
    name: "Little heart",
    note: "For the little soul who means the whole world to someone.",
    mood: "Soft & tender",
    accent: "#96445e",
    paper: "#fcf0f3",
    ink: "#4b2936",
    font: "Georgia",
    layout: "soft",
    centered: true,
  },
  {
    id: "neighborhood",
    name: "Neighborhood",
    note: "A friendly community notice, made to be noticed on your next walk.",
    mood: "Local & friendly",
    accent: "#45623b",
    paper: "#f4f4e5",
    ink: "#2e3c28",
    font: "Arial",
    layout: "notice",
  },
  {
    id: "midnight",
    name: "Midnight signal",
    note: "Deep navy and golden light. A striking notice with a reassuring heart.",
    mood: "Striking & modern",
    accent: "#edbe6f",
    paper: "#182f43",
    ink: "#f8f1e4",
    font: "Arial",
    layout: "bold",
  },
  {
    id: "golden-hour",
    name: "Golden hour",
    note: "A little warmth, a familiar face, and a reason to look a little closer.",
    mood: "Hopeful & sunny",
    accent: "#a85a16",
    paper: "#fff6de",
    ink: "#583a20",
    font: "Georgia",
    layout: "sunrise",
    centered: true,
  },
  {
    id: "paper-ink",
    name: "Paper & ink",
    note: "Timeless lettering and a strong frame. Beautiful on a neighborhood noticeboard.",
    mood: "Timeless & print-friendly",
    accent: "#34352f",
    paper: "#faf8f0",
    ink: "#34352f",
    font: "Georgia",
    layout: "frame",
    centered: true,
  },
  {
    id: "hello-friend",
    name: "Hello, friend",
    note: "An open, gentle design that invites someone to stop and help.",
    mood: "Gentle & welcoming",
    accent: "#346a82",
    paper: "#edf5f7",
    ink: "#264b5a",
    font: "Arial",
    layout: "ribbon",
  },
  {
    id: "coral-call",
    name: "A familiar face",
    note: "Expressive coral, generous space, and their name front and center.",
    mood: "Expressive & caring",
    accent: "#b84d35",
    paper: "#fff0e8",
    ink: "#553529",
    font: "Georgia",
    layout: "coral",
  },
];
export function posterDesign(id: TemplateId) {
  return posterDesigns.find((design) => design.id === id) ?? posterDesigns[0];
}
export function designUse(id: TemplateId) {
  if (id === "urgent" || id === "clean" || id === "paper-ink")
    return "Suggested for print";
  if (id === "midnight" || id === "little-heart" || id === "coral-call")
    return "Suggested for social · more colour ink";
  return "Print & social";
}
