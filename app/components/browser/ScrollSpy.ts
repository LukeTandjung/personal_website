import { Effect, Queue, Stream } from "effect";
import { Mount } from "effect/ui";
import type { SectionName } from "types";

export type SectionChange = { readonly name: SectionName };

export const ScrollSpy = Mount.makeStream(
  "ScrollSpy",
  {},
  (node: HTMLElement) =>
    Stream.callback<SectionChange>(
      Effect.fnUntraced(function* (queue) {
        const doc = node.ownerDocument;
        const view = doc.defaultView;
        if (view === null) return;

        const names: Array<SectionName> = ["about", "articles", "contacts"];
        const currentSection = (): SectionName => {
          let found: SectionName = "about";
          for (const name of names) {
            const element = doc.getElementById(name);
            if (
              element !== null &&
              element.getBoundingClientRect().top < 140
            ) {
              found = name;
            }
          }
          return found;
        };

        const onScroll = (): void => {
          Queue.offerUnsafe(queue, { name: currentSection() });
        };

        view.addEventListener("scroll", onScroll, { passive: true });
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            view.removeEventListener("scroll", onScroll);
          }),
        );
      }),
    ),
);
