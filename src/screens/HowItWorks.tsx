import AppLink from "../components/AppLink";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { View } from "../features/navigation";
const steps = [
  [
    "Choose lost, found or reunited",
    "Start with the situation. Lost and found notices help your community get in touch. Reunited cards share a thank-you without including earlier contact or location details. Try the homepage sample without changing your draft.",
  ],
  [
    "Add a clear photo",
    "Choose a recent JPEG, PNG, or WebP photo up to 12 MB. Use zoom, positioning, and rotation to keep your pet recognizable. Your photo is processed on this device.",
  ],
  [
    "Describe your pet",
    "Add their name and type. If you found a pet, their name can be left blank. Open the optional identifying-details section for color, markings and other information. Keep a few identifying details private when verifying an owner.",
  ],
  [
    "Add the last-seen details",
    "Choose the date, approximate local time, and general neighborhood. Confirm the country suggestion and add the city. Leave out precise home addresses and microchip numbers.",
  ],
  [
    "Choose what contact details to publish",
    "Enter a valid email or phone number and tick the details you want included. Your preferred contact method must also be selected for publication. Review these details before sharing.",
  ],
  [
    "Preview and download",
    "Use Explore poster designs below the preview to browse ten designs; your photo and details stay in place. Select A4 or US Letter and colour or black-and-white print appearance. Download PDF or choose Print poster. Open More formats for poster PNG, a complete ZIP kit and optional contact QR. Social images retain the selected colour design.",
  ],
  [
    "Share with your community",
    "WhatsApp, X and Email buttons share your caption as text only. Save square or story images separately, or use Device share menu with a compatible browser and installed app. Device sharing does not prepare posts on social websites. No image downloads automatically when you share text or cancel sharing.",
  ],
  [
    "Follow the search checklist",
    "Search safely nearby, notify neighbors, shelters, and veterinary clinics, and update your microchip registry if applicable. Save sightings in your private notes and watch out for recovery scams.",
  ],
  [
    "Keep a backup of your progress",
    "Your draft, photo, settings, checklist, and notes save in this browser. The maker can also keep up to six local draft copies. Loading a copy requires confirmation before replacing the editor. Use Privacy & saved data to export the current draft as a JSON backup, restore it later, or delete all saved drafts. Backups do not include the entire copy library. Keep them private because they include your photo and contact details.",
  ],
];
export default function HowItWorks({
  navigate,
}: {
  navigate: (view: View) => void;
}) {
  return (
    <section className="shell workspace">
      <div className="guide-intro">
        <div className="eyebrow">YOUR COMPLETE GUIDE</div>
        <h1>Make a poster. Get it ready to share.</h1>
        <p className="lead">
          Make a poster, help your community recognize your pet, and keep your
          search organized. No registration or payment is needed.
        </p>
        <div className="guide-actions">
          <AppLink className="button" view="create" navigate={navigate}>
            Create a Missing Pet Poster <ArrowRight size={18} />
          </AppLink>
          <AppLink className="text-button" view="checklist" navigate={navigate}>
            Start the search checklist <ArrowRight size={16} />
          </AppLink>
        </div>
      </div>
      <ol className="guide-steps">
        {steps.map(([title, description], i) => (
          <li className="panel" key={title}>
            <span className="guide-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2>{title}</h2>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className="notice">
        <ShieldCheck size={22} />
        <span>
          Only the contact details you select appear in exports. Sighting notes
          stay private. Downloading or sharing a file creates a copy you
          control; deleting a draft does not remove files already shared.
        </span>
      </div>
      <section className="panel guide-faq">
        <h2>Questions you may have</h2>
        {[
          [
            "Where are my photo and draft stored?",
            "They stay in IndexedDB in this browser on this device. Another browser or device will not have them unless you restore your exported backup there.",
          ],
          [
            "Will my draft always be here?",
            "Clearing browser storage, private browsing, or browser storage limits can remove your work. Export a backup before leaving if you need a reliable copy.",
          ],
          [
            "Does the QR code open a public pet profile?",
            "No. It opens an email or a phone call using the contact method you selected. There is no hosted public pet page.",
          ],
          [
            "Can the app publish to social media for me?",
            "You choose the destination and finish the post yourself. Some apps accept an image and text together; others require you to paste the caption or attach the image manually.",
          ],
          [
            "How should I print the poster?",
            "Download a PDF in the paper size you plan to use. Open it in your PDF viewer, review the print preview, and use the matching paper size. Ask permission before displaying posters.",
          ],
          [
            "Will this guarantee my pet is found?",
            "No tool can guarantee a reunion. Use the poster alongside a safe local search and regular contact with shelters and veterinary clinics. If there is immediate physical danger, contact the appropriate local authority or emergency service.",
          ],
        ].map(([title, description]) => (
          <details key={title}>
            <summary>{title}</summary>
            <p>{description}</p>
          </details>
        ))}
      </section>
      <AppLink className="text-button" view="privacy" navigate={navigate}>
        Manage privacy, backups, and saved data <ArrowRight size={16} />
      </AppLink>
    </section>
  );
}
