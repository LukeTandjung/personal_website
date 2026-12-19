import { Effect, Queue, Stream } from "effect";
import { Mount } from "effect/ui";

export type WindowTrackerEvent =
  | {
      readonly _tag: "MeasuredViewport";
      readonly width: number;
      readonly height: number;
    }
  | {
      readonly _tag: "ResizedViewport";
      readonly width: number;
      readonly height: number;
    }
  | { readonly _tag: "MovedPointer"; readonly x: number; readonly y: number }
  | { readonly _tag: "ReleasedPointer" };

export const WindowTracker = Mount.makeStream(
  "WindowTracker",
  {},
  (node: HTMLElement) =>
    Stream.callback<WindowTrackerEvent>(
      Effect.fnUntraced(function* (queue) {
        const view = node.ownerDocument.defaultView;
        if (view === null) return;

        const offer = (event: WindowTrackerEvent): void => {
          Queue.offerUnsafe(queue, event);
        };

        offer({
          _tag: "MeasuredViewport",
          width: view.innerWidth,
          height: view.innerHeight,
        });

        const onMove = (event: PointerEvent): void => {
          offer({
            _tag: "MovedPointer",
            x: event.clientX,
            y: event.clientY,
          });
        };
        const onUp = (): void => {
          offer({ _tag: "ReleasedPointer" });
        };
        const onResize = (): void => {
          offer({
            _tag: "ResizedViewport",
            width: view.innerWidth,
            height: view.innerHeight,
          });
        };

        view.addEventListener("pointermove", onMove);
        view.addEventListener("pointerup", onUp);
        view.addEventListener("pointercancel", onUp);
        view.addEventListener("resize", onResize);

        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            view.removeEventListener("pointermove", onMove);
            view.removeEventListener("pointerup", onUp);
            view.removeEventListener("pointercancel", onUp);
            view.removeEventListener("resize", onResize);
          }),
        );
      }),
    ),
);
