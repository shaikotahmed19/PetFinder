import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import PosterPreview from "../components/PosterPreview";
import { fresh } from "../features/model";

afterEach(cleanup);
it.each([
  ["lost", "urgent", "MISSING PET", "#b83e2f"],
  ["found", "urgent", "FOUND PET", "#285c79"],
  ["reunited", "urgent", "BACK HOME", "#36715b"],
  ["lost", "clean", "MISSING PET", "#163f38"],
  ["found", "clean", "FOUND PET", "#163f38"],
  ["reunited", "clean", "BACK HOME", "#163f38"],
] as const)(
  "updates the empty %s preview to the %s template",
  (notice, template, heading, color) => {
    const state = fresh();
    const pet = { ...state.pet, notice };
    const { rerender } = render(
      <PosterPreview
        pet={pet}
        photo={null}
        settings={{ ...state.settings, template: "urgent" }}
      />,
    );
    rerender(
      <PosterPreview
        pet={pet}
        photo={null}
        settings={{ ...state.settings, template }}
      />,
    );
    expect(screen.getByText(heading)).toHaveStyle({ backgroundColor: color });
  },
);
