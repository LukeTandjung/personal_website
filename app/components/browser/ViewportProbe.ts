import { Effect } from "effect";
import { Mount } from "effect/ui";

export const ViewportProbe = Mount.make(
  "ViewportProbe",
  {},
  (node: HTMLElement) =>
    Effect.sync(() => {
      const view = node.ownerDocument.defaultView;
      return {
        width: view?.innerWidth ?? 0,
        height: view?.innerHeight ?? 0,
      };
    }),
);
