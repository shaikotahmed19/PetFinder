import AppLink from "./AppLink";
import type { Pet } from "../features/model";
import type { View } from "../features/navigation";

export default function NextSteps({
  pet,
  navigate,
}: {
  pet: Pet;
  navigate: (view: View) => void;
}) {
  return (
    <section className="panel next-steps">
      <span className="eyebrow">PUT YOUR POSTER TO WORK</span>
      <h2>
        {pet.notice === "reunited"
          ? "Close the loop with your community"
          : "Your files are a starting point"}
      </h2>
      <ol>
        {(pet.notice === "reunited"
          ? [
              "Update earlier posts and tell the people who helped.",
              "Remove printed missing-pet notices.",
              "Share a thank-you card if you wish.",
            ]
          : [
              "Share the image and caption in relevant local groups, following their rules.",
              "Contact nearby veterinary clinics, rescue organisations and animal services.",
              "Ask permission to put posters on local noticeboards. Update or remove them when the situation changes.",
            ]
        ).map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
      <p className="helper">
        PawNotice creates your files. It does not distribute alerts, search
        shelter databases or track your pet.
      </p>
      <AppLink view="checklist" navigate={navigate} className="text-button">
        {pet.notice === "found"
          ? "Open the found-pet checklist"
          : pet.notice === "reunited"
            ? "Open the follow-up checklist"
            : "Open your search checklist"}{" "}
        →
      </AppLink>
    </section>
  );
}
