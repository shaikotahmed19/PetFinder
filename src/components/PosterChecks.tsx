import { useEffect, useState } from "react";
import { CheckCircle2, ScanEye } from "lucide-react";
import type { Pet, Settings } from "../features/model";
import { loadImage } from "../lib/image";
import { posterAdvice } from "../features/posterAdvice";

export default function PosterChecks({
  pet,
  settings,
  photo,
}: {
  pet: Pet;
  settings: Settings;
  photo: string | null;
}) {
  const [image, setImage] = useState<{
    photo: string;
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    let active = true;
    if (photo)
      void loadImage(photo)
        .then((im) => {
          if (active) setImage({ photo, width: im.width, height: im.height });
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [photo]);
  if (!photo) return null;
  const tips = posterAdvice(
    pet,
    settings,
    image?.photo === photo ? image : null,
  );
  return (
    <details className="poster-checks" open={tips.length > 0}>
      <summary>
        <ScanEye size={17} /> Before you print or share
        {tips.length > 0 && <span>{tips.length} tips</span>}
      </summary>
      {tips.length > 0 && (
        <ul>
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      )}
      <p>
        <CheckCircle2 size={15} /> Check the face, location, date and contact
        details in the preview. Print one copy to check readability before
        making more.
      </p>
      <small>
        These are basic checks, not an assessment of image sharpness or pet
        recognition.
      </small>
    </details>
  );
}
