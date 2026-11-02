import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
export const mark = (dark = false) =>
  `<path d="M16 6h32a8 8 0 0 1 8 8v29L42 58H16a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8Z" fill="${dark ? "#99baa5" : "#21584b"}"/><path d="M42 58V47a4 4 0 0 1 4-4h10L42 58Z" fill="${dark ? "#6e9880" : "#628c76"}"/><g fill="${dark ? "#20392e" : "#fbfaf3"}"><ellipse cx="21" cy="27" rx="4.5" ry="6" transform="rotate(-27 21 27)"/><ellipse cx="29" cy="20" rx="4.5" ry="6" transform="rotate(-8 29 20)"/><ellipse cx="40" cy="21" rx="4.5" ry="6" transform="rotate(15 40 21)"/><ellipse cx="47" cy="29" rx="4" ry="5.5" transform="rotate(28 47 29)"/><path d="M23 43c0-4 6-13 11-13s12 9 12 13c0 7-8 4-12 4s-11 3-11-4Z"/></g><circle cx="54" cy="10" r="6" fill="#d9ac69"/>`;
const svg = (content, w, h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
const icon = svg(mark(), 64, 64);
await mkdir("public/brand", { recursive: true });
await writeFile("public/favicon.svg", icon);
await writeFile("public/brand/pawnotice-mark.svg", icon);
for (const dark of [false, true]) {
  const color = dark ? "#d2dacf" : "#24473b";
  const word = svg(
    `<g transform="translate(2 4)">${mark(dark)}</g><text x="79" y="48" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" letter-spacing="-1.5" fill="${color}">Paw<tspan font-weight="400">Notice</tspan></text>`,
    302,
    72,
  );
  await writeFile(
    `public/brand/pawnotice-logo${dark ? "-dark" : ""}.svg`,
    word,
  );
  await writeFile(
    `public/brand/pawnotice-logo${dark ? "-dark" : ""}.png`,
    new Resvg(word, { fitTo: { mode: "width", value: 1208 } }).render().asPng(),
  );
}
const png = (size) =>
  new Resvg(icon, { fitTo: { mode: "width", value: size } }).render().asPng();
for (const [name, size] of [
  ["favicon-16.png", 16],
  ["favicon-32.png", 32],
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
])
  await writeFile("public/" + name, png(size));
// A PNG-backed ICO is supported by current desktop browsers and Windows.
const icoImage = png(32);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header[6] = 32;
header[7] = 32;
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(icoImage.length, 14);
header.writeUInt32LE(22, 18);
await writeFile("public/favicon.ico", Buffer.concat([header, icoImage]));
const card = svg(
  `<rect width="1200" height="630" fill="#fbfaf6"/><rect width="1200" height="12" fill="#21584b"/><circle cx="1060" cy="300" r="210" fill="#edf0e4"/><g transform="translate(64 48) scale(1.05)">${mark()}</g><text x="145" y="95" font-family="Arial,sans-serif" font-size="36" font-weight="700" fill="#24473b">Paw<tspan font-weight="400">Notice</tspan></text><text x="70" y="257" font-family="Arial,sans-serif" font-size="75" font-weight="700" fill="#24473b">Pet posters.</text><text x="70" y="349" font-family="Arial,sans-serif" font-size="64" font-weight="700" fill="#24473b">Ready to print and share.</text><path d="M72 384h655" stroke="#cba572" stroke-width="5"/><text x="70" y="453" font-family="Arial,sans-serif" font-size="28" fill="#627269">Lost, found and reunited. PDF, PNG and social images.</text><text x="70" y="502" font-family="Arial,sans-serif" font-size="28" fill="#627269">No signup. Your photos stay on your device.</text>`,
  1200,
  630,
);
await writeFile("public/social-preview.png", new Resvg(card).render().asPng());
await writeFile(
  "public/site.webmanifest",
  JSON.stringify(
    {
      name: "PawNotice",
      short_name: "PawNotice",
      description: "Free missing pet posters and a practical search checklist.",
      start_url: "/",
      display: "browser",
      theme_color: "#21584b",
      background_color: "#fbfaf6",
      icons: [
        {
          src: "/icon-192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
      ],
    },
    null,
    2,
  ),
);
console.log(
  "Generated PawNotice vector logos, PNGs, favicon files, manifest, and social preview.",
);

const logoPreview = svg(
  `<rect width="1000" height="300" rx="20" fill="#fbfaf6"/><g transform="translate(77 49) scale(2.8)">${await readFile("public/brand/pawnotice-logo.svg", "utf8")}</g>`,
  1000,
  300,
);
await writeFile(
  "public/brand/pawnotice-preview.png",
  new Resvg(logoPreview).render().asPng(),
);
