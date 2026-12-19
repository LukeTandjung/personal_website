import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Tone } from "types";

// Post-it note callout from the paper design system; a slight rotation keeps
// it looking hand-placed. Accent colouring comes from the semantic tone-*
// classes in app.css.
export const Callout = <M, C extends View.Children<M>>(
  h: Html.H<M>,
  options: {
    readonly tone?: Tone;
    readonly title?: string;
    readonly rotate?: number;
    readonly className?: string;
    readonly children: C;
  },
) => {
  const tone = options.tone ?? "info";
  const rotate = options.rotate ?? -0.4;
  return h.div
    .class(
      `tone-${tone} texture-postit rounded-hand bg-cover px-4 py-3 font-mono text-sm text-char-default shadow-paper`,
      options.className,
    )
    .style({ transform: `rotate(${rotate}deg)` })
    .children(
      options.title !== undefined
        ? h.h3
            .class(
              "mb-1 font-display text-xl leading-tight font-normal text-tone",
            )
            .children(options.title)
        : null,
      options.children,
    );
};
