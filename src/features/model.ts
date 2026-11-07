import { detectCountry } from "./country";
import { z } from "zod";
import { petTypes } from "./petTypes";
import { templateIds } from "./posterDesigns";
const text = (max = 120) =>
  z.string().trim().max(max, `Please use ${max} characters or fewer.`);
export const draftSchema = z.object({
  notice: z.enum(["lost", "found", "reunited"]).optional(),
  name: text(60),
  type: z.enum(petTypes),
  breed: text(80),
  color: text(80),
  size: text(40),
  features: text(250),
  date: text(10).refine(
    (value) =>
      !value ||
      (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value),
    "Choose a valid calendar date.",
  ),
  time: text(5).refine(
    (value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
    "Choose a valid time.",
  ),
  area: text(120),
  city: text(80),
  region: text(80),
  country: text(80),
  additional: text(250),
  contactName: text(60),
  email: text(150),
  phone: text(40),
  preferred: z.enum(["email", "phone"]),
  publishEmail: z.boolean(),
  publishPhone: z.boolean(),
  publishName: z.boolean(),
});
export const petSchema = draftSchema.superRefine((d, ctx) => {
  const reunited = d.notice === "reunited";
  const required: (keyof typeof d)[] = reunited
    ? ["name"]
    : d.notice === "found"
      ? ["date", "area", "city", "country"]
      : ["name", "date", "area", "city", "country"];
  for (const field of required)
    if (!d[field])
      ctx.addIssue({
        code: "custom",
        path: [field],
        message: "Please fill in this field.",
      });
  if (
    !reunited &&
    d.date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
      !Number.isFinite(Date.parse(d.date)) ||
      new Date(d.date).toISOString().slice(0, 10) !== d.date ||
      d.date > localDate())
  )
    ctx.addIssue({
      code: "custom",
      path: ["date"],
      message: "Choose a valid date, today or earlier.",
    });
  if (!reunited && d.email && !z.email().safeParse(d.email).success)
    ctx.addIssue({
      code: "custom",
      path: ["email"],
      message: "Enter a valid email address.",
    });
  if (!reunited && d.phone && !validPhone(d.phone))
    ctx.addIssue({
      code: "custom",
      path: ["phone"],
      message:
        "Enter a valid phone number (7–15 digits, with country code if needed).",
    });
  if (
    !reunited &&
    !(d.publishEmail && z.email().safeParse(d.email).success) &&
    !(d.publishPhone && validPhone(d.phone))
  )
    ctx.addIssue({
      code: "custom",
      path: ["email"],
      message: "Choose at least one valid contact detail to publish.",
    });
  if (
    !reunited &&
    ((d.preferred === "email" &&
      !(d.publishEmail && z.email().safeParse(d.email).success)) ||
      (d.preferred === "phone" && !(d.publishPhone && validPhone(d.phone))))
  )
    ctx.addIssue({
      code: "custom",
      path: ["preferred"],
      message:
        "Your preferred method must be valid and selected for publication.",
    });
});
export const validPhone = (s: string) =>
  /^[+\d\s().-]+$/.test(s) &&
  s.replace(/\D/g, "").length >= 7 &&
  s.replace(/\D/g, "").length <= 15;
export function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export type Pet = z.infer<typeof draftSchema>;
export const emptyPet: Pet = {
  notice: "lost",
  name: "",
  type: "Dog",
  breed: "",
  color: "",
  size: "",
  features: "",
  date: "",
  time: "",
  area: "",
  city: "",
  region: "",
  country: "United States",
  additional: "",
  contactName: "",
  email: "",
  phone: "",
  preferred: "email",
  publishEmail: true,
  publishPhone: false,
  publishName: false,
};
export const settingsSchema = z.object({
  template: z.enum(templateIds),
  printStyle: z.enum(["color", "ink"]).optional(),
  paper: z.enum(["a4", "letter"]),
  qr: z.boolean(),
  zoom: z.number().min(1).max(3),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  rotation: z.number().int().min(0).max(270).multipleOf(90),
});
export type Settings = z.infer<typeof settingsSchema>;
export const defaultSettings: Settings = {
  template: "urgent",
  paper: "a4",
  qr: false,
  zoom: 1,
  x: 50,
  y: 50,
  rotation: 0,
};
export const photoSchema = z
  .string()
  .max(8_000_000)
  .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
  .nullable();
export const backupSchema = z.object({
  version: z.literal(1),
  pet: draftSchema,
  photo: photoSchema,
  settings: settingsSchema,
  checked: z.array(z.string()).max(30),
  sightings: z.string().max(3000),
});
export type Saved = z.infer<typeof backupSchema>;
export const fresh = (): Saved => ({
  version: 1,
  pet: { ...emptyPet, country: detectCountry()?.name || "" },
  photo: null,
  settings: { ...defaultSettings },
  checked: [],
  sightings: "",
});
export function parseBackup(s: string): Saved {
  if (s.length > 9_000_000) throw new Error("Backup is too large.");
  try {
    return backupSchema.parse(JSON.parse(s));
  } catch {
    throw new Error(
      "This backup is invalid or incompatible. Choose a JSON backup exported by PawNotice.",
    );
  }
}
export const serializeBackup = (s: Saved) =>
  JSON.stringify(backupSchema.parse(s), null, 2);
