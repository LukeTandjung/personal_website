import { Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";

export const SetArticleHtml = Mount.make(
  "SetArticleHtml",
  { args: { html: Schema.String } },
  (node: HTMLElement, _args, changes) =>
    Stream.runForEach(changes, ({ html }) =>
      Effect.sync(() => {
        if (node.innerHTML !== html) {
          node.innerHTML = html;
        }
      }),
    ).pipe(Effect.as(Component.noop)),
);
