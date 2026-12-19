import { Option, Schema } from "effect";
import { Mount, UiSchema } from "effect/ui";
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { PhotoSchema } from "types";
import { ViewportProbe } from "../browser/ViewportProbe";

const PhotoTrigger = Html.ref("PhotoTrigger", "button");

const INSPECTED_PHOTO_SCALE = 2;

const RectPayloadSchema = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  top: Schema.Number,
  right: Schema.Number,
  bottom: Schema.Number,
  left: Schema.Number,
});

const ViewportSchema = Schema.Struct({
  width: Schema.Number,
  height: Schema.Number,
});

const ZoomSchema = Schema.Struct({
  dx: Schema.Number,
  dy: Schema.Number,
});

const PhotoModel = Schema.Struct({
  open: Schema.Boolean,
  closing: Schema.Boolean,
  dismissed: Schema.Boolean,
  zoom: Schema.NullOr(ZoomSchema),
  viewport: ViewportSchema,
});

const PhotoMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  DismissedByPopup: {},
  MeasuredTrigger: { rect: Schema.NullOr(RectPayloadSchema) },
  MeasuredViewport: { width: Schema.Number, height: Schema.Number },
  ResizedViewport: { width: Schema.Number, height: Schema.Number },
  Settled: { open: Schema.Boolean },
  FocusedTrigger: {},
  ChangedLayout: {},
});

// A polaroid-style photo pinned around the paper sheet. Clicking it opens the
// zoomed photo as a modal popup that flies out from the pinned spot and back
// on dismiss via the .paper-popup starting/ending styles.
export const PolaroidPhoto = Html.component({
  name: "PolaroidPhoto",
  props: Schema.Struct({ photo: PhotoSchema }),
  model: PhotoModel,
  message: PhotoMessage,
}).make({
  init: () => ({
    open: false,
    closing: false,
    dismissed: false,
    zoom: null,
    viewport: { width: 0, height: 0 },
  }),
  update: {
    RequestedOpen: ($) => {
      if ($.model.open) return $.model;
      return $.run(
        HtmlCommand.measure(PhotoTrigger, (rect) =>
          PhotoMessage.MeasuredTrigger({
            rect: Option.isSome(rect) ? rect.value : null,
          }),
        ),
      );
    },
    MeasuredTrigger: ($, { rect }) => {
      const viewport = $.model.viewport;
      if (
        rect === null ||
        viewport.width === 0 ||
        viewport.height === 0
      ) {
        return $.evolve({ open: true, closing: false, dismissed: false });
      }
      const mobile = viewport.width < 640;
      const dx = rect.left + rect.width / 2 - viewport.width * 0.5;
      const dy =
        rect.top + rect.height / 2 - viewport.height * (mobile ? 0.5 : 0.46);
      return $.evolve({
        open: true,
        closing: false,
        dismissed: false,
        zoom: { dx, dy },
      });
    },
    RequestedClose: ($) =>
      $.model.open
        ? $.evolve({ open: false, closing: true, dismissed: true })
        : $.model,
    DismissedByPopup: ($) =>
      $.model.open
        ? $.evolve({ open: false, closing: false, dismissed: true })
        : $.model,
    MeasuredViewport: ($, { width, height }) =>
      $.evolve({ viewport: { width, height } }),
    ResizedViewport: ($, { width, height }) =>
      $.evolve({ viewport: { width, height } }),
    Settled: ($, { open }) => {
      if (open) return $.model;
      const shouldFocus = $.model.dismissed;
      const next = $.evolve({ closing: false, dismissed: false });
      return shouldFocus
        ? next.run(
            HtmlCommand.focus(PhotoTrigger, () =>
              PhotoMessage.FocusedTrigger(),
            ),
          )
        : next;
    },
    FocusedTrigger: ($) => $.model,
    ChangedLayout: ($) =>
      $.model.open
        ? $.evolve({ open: false, closing: false, dismissed: true })
        : $.model,
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(max-width: 1023px)", () =>
      PhotoMessage.ChangedLayout(),
    ),
    HtmlSubscription.onWindow("resize", ({ width, height }) =>
      PhotoMessage.ResizedViewport({ width, height }),
    ),
  ],
  view: (h, model) => {
    const photo = h.props.photo;
    const zoom = model.zoom;
    const mobile = model.viewport.width < 640;
    const gutter = mobile ? 32 : 120;
    const zoomWidth =
      zoom === null
        ? 0
        : Math.min(
            photo.width * INSPECTED_PHOTO_SCALE,
            Math.max(1, model.viewport.width - gutter),
            Math.max(1, (model.viewport.height - gutter) * 0.8),
          );
    const popupStyle: Html.Style =
      zoom === null || zoomWidth === 0
        ? {}
        : {
            width: `${zoomWidth}px`,
            "--popup-translate": `${-zoomWidth / 2}px ${(-zoomWidth * 1.25) / 2}px`,
            "--popup-from-translate": `${-zoomWidth / 2 + zoom.dx}px ${(-zoomWidth * 1.25) / 2 + zoom.dy}px`,
            "--popup-from-scale": `${photo.width / zoomWidth}`,
            "--popup-from-rotate": `${photo.rotate}deg`,
          };

    const triggerStyle: Html.Style = {
      display: "block",
      position: photo.inline === true ? "relative" : "absolute",
      top: photo.inline === true ? undefined : photo.position?.top,
      left: photo.inline === true ? undefined : photo.position?.left,
      right: photo.inline === true ? undefined : photo.position?.right,
      width: `${photo.width}px`,
      maxWidth: photo.inline === true ? "calc(100vw - 4rem)" : undefined,
      alignSelf: photo.inline === true ? "flex-end" : undefined,
      transform: `rotate(${photo.rotate}deg)`,
    };

    const photoBackground = { backgroundImage: `url(${photo.src})` };
    const captionSize =
      zoom === null ? 20 : (15 * zoomWidth) / photo.width;

    return Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => PhotoMessage.RequestedOpen(),
        RequestedClose: () => PhotoMessage.RequestedClose(),
        Settled: ({ open }) => PhotoMessage.Settled({ open }),
      },
      view: (dialog) =>
        h.div.style({ display: "contents" }).children(
          dialog
            .trigger(
              h.button
                .ref(PhotoTrigger)
                .onMount(
                  ViewportProbe().pipe(
                    Mount.map(({ width, height }) =>
                      PhotoMessage.MeasuredViewport({ width, height }),
                    ),
                  ),
                )
                .attr("aria-label", `Photo: ${photo.caption}`)
                .class(
                  "pointer-events-auto m-0 cursor-zoom-in border-0 bg-transparent p-0 text-left",
                  model.open || model.closing ? "invisible" : false,
                )
                .style(triggerStyle),
            )
            .children(
              h.span
                .class(
                  "block aspect-[4/5] w-full rounded-xs bg-paper-grey-l1 bg-cover bg-center shadow-lift",
                )
                .style(photoBackground),
              h.span
                .class(
                  "pointer-events-none absolute right-0 bottom-[3%] left-0 text-center font-hand text-char-muted",
                )
                .style({
                  fontSize: "15px",
                  lineHeight: "22.5px",
                })
                .children(photo.caption),
            ),
          dialog.portal(h.div)?.children(
            dialog.backdrop(
              h.div.class(
                "pointer-events-auto fixed inset-0 z-[60] cursor-zoom-out",
              ),
            ),
            dialog
              .popup(
                h.div
                  .class(
                    "paper-popup pointer-events-auto fixed top-1/2 left-1/2 z-[70] cursor-zoom-out outline-none sm:top-[46%]",
                  )
                  .style(popupStyle)
                  .on("click", PhotoMessage.DismissedByPopup()),
              )
              .children(
                dialog.title(h.h2.class("sr-only")).children(photo.caption),
                h.span
                  .class(
                    "block aspect-[4/5] w-full rounded-xs bg-paper-grey-l1 bg-cover bg-center shadow-lift",
                  )
                  .style(photoBackground),
                h.span
                  .class(
                    "pointer-events-none absolute right-0 bottom-[3%] left-0 text-center font-hand text-char-muted",
                  )
                  .style({
                    fontSize: `${captionSize}px`,
                    lineHeight: `${captionSize * 1.5}px`,
                  })
                  .children(photo.caption),
              ),
          ),
        ),
    });
  },
});
