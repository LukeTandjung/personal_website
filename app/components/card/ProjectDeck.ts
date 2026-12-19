import { Effect, Schema, Stream } from "effect";
import { Mount, Subscription, UiSchema } from "effect/ui";
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { ProjectSchema, type Project, type Tone } from "types";
import {
  WindowTracker,
  type WindowTrackerEvent,
} from "../browser/WindowTracker";

const DragSchema = Schema.Struct({
  index: Schema.Number,
  startX: Schema.Number,
  startY: Schema.Number,
  dx: Schema.Number,
  dy: Schema.Number,
  moved: Schema.Boolean,
});

const ReturningSchema = Schema.Struct({
  index: Schema.Number,
  dx: Schema.Number,
  dy: Schema.Number,
});

const ViewportSchema = Schema.Struct({
  width: Schema.Number,
  height: Schema.Number,
});

const ProjectDeckModel = Schema.Struct({
  order: Schema.Array(Schema.Number),
  drawn: Schema.NullOr(Schema.Number),
  shown: Schema.Number,
  returning: Schema.NullOr(ReturningSchema),
  returnPhase: Schema.Literals(["start", "fly"]),
  entryRotate: Schema.Number,
  drag: Schema.NullOr(DragSchema),
  viewport: ViewportSchema,
});
type ProjectDeckModel = typeof ProjectDeckModel.Type;

const ProjectDeckMessage = UiSchema.TaggedEnum({
  PressedCard: {
    index: Schema.Number,
    x: Schema.Number,
    y: Schema.Number,
  },
  PressedPopup: { x: Schema.Number, y: Schema.Number },
  MovedPointer: { x: Schema.Number, y: Schema.Number },
  ReleasedPointer: {},
  ActivatedCard: { index: Schema.Number },
  RequestedClose: {},
  AdvancedReturnPhase: {},
  ReturnedCardLanded: {},
  MeasuredViewport: { width: Schema.Number, height: Schema.Number },
  ResizedViewport: { width: Schema.Number, height: Schema.Number },
});

const trackerToMessage = (event: WindowTrackerEvent) => {
  switch (event._tag) {
    case "MeasuredViewport":
      return ProjectDeckMessage.MeasuredViewport({
        width: event.width,
        height: event.height,
      });
    case "ResizedViewport":
      return ProjectDeckMessage.ResizedViewport({
        width: event.width,
        height: event.height,
      });
    case "MovedPointer":
      return ProjectDeckMessage.MovedPointer({ x: event.x, y: event.y });
    case "ReleasedPointer":
      return ProjectDeckMessage.ReleasedPointer();
  }
};

const statusTone = (status: Project["status"]): Tone => {
  switch (status) {
    case "live":
      return "success";
    case "in progress":
      return "warning";
    case "discontinued":
      return "danger";
  }
};

const cardTint = (index: number): string =>
  ["bg-tint-blue", "bg-tint-red", "bg-tint-yellow", "bg-tint-green"][index % 4] ??
  "bg-tint-blue";

const CARD_FRAME =
  "texture-grain box-border h-[210px] w-[320px] touch-none overflow-hidden rounded-hand-sm border border-line-default font-mono text-char-default select-none";

const beginReturn = (model: ProjectDeckModel): ProjectDeckModel => {
  if (model.drawn === null) return model;
  const active = model.drawn;
  const held = model.drag !== null && model.drag.index === active;
  return {
    ...model,
    returning: {
      index: active,
      dx: held && model.drag !== null ? model.drag.dx : 0,
      dy: held && model.drag !== null ? model.drag.dy : 0,
    },
    returnPhase: "start",
    drawn: null,
    drag: null,
  };
};

const drawFields = (model: ProjectDeckModel, index: number) => {
  const previous = model.order;
  const position = previous.indexOf(index);
  const depth = previous.length - 1 - position;
  return {
    entryRotate: -8 - depth * 16,
    order: [index, ...previous.filter((item) => item !== index)],
    drawn: index,
    shown: index,
    drag: null,
  };
};

const deckCardStyle = (model: ProjectDeckModel, index: number): Html.Style => {
  const position = model.order.indexOf(index);
  const depth = model.order.length - 1 - position;
  const activeDrag =
    model.drag !== null && model.drag.index === index ? model.drag : null;

  if (
    model.returning !== null &&
    model.returning.index === index &&
    model.returnPhase === "start" &&
    model.viewport.width > 0
  ) {
    const vw = model.viewport.width;
    const vh = model.viewport.height;
    const narrow = vw < 640;
    const compact = vw < 1024;
    const scale = Math.min(
      2.2,
      (vw - (narrow ? 32 : 120)) / 320,
      (vh - (narrow ? 64 : 140)) / 210,
    );
    const restY = compact ? 0.5 : 0.46;
    const deckX = compact ? vw - 48 : vw - 88;
    const deckY = compact ? vh - 18 : vh - 17;
    return {
      transition: "none",
      zIndex: `${40 + position}`,
      transform: `translate(${vw * 0.5 - deckX + model.returning.dx}px,${vh * restY - deckY + model.returning.dy}px) rotate(-1.5deg) scale(${scale})`,
    };
  }

  return {
    transition:
      activeDrag !== null
        ? "none"
        : "transform 0.38s cubic-bezier(0.22,1,0.36,1)",
    zIndex: `${40 + position}`,
    transform: `translate(${activeDrag !== null ? activeDrag.dx : 0}px,${activeDrag !== null ? activeDrag.dy : 0}px) rotate(${-8 - depth * 16}deg) scale(var(--project-deck-scale, 1))`,
  };
};

const drawnCardStyle = (model: ProjectDeckModel): Html.Style => {
  const vw = model.viewport.width;
  const vh = model.viewport.height;
  if (vw === 0 || vh === 0) return {};

  const activeDrag =
    model.drag !== null && model.drag.index === model.drawn
      ? model.drag
      : null;
  const dx = activeDrag !== null ? activeDrag.dx : 0;
  const dy = activeDrag !== null ? activeDrag.dy : 0;
  const narrow = vw < 640;
  const compact = vw < 1024;
  const scale = Math.min(
    2.2,
    (vw - (narrow ? 32 : 120)) / 320,
    (vh - (narrow ? 64 : 140)) / 210,
  );
  const restY = compact ? 0.5 : 0.46;
  const deckX = compact ? vw - 48 : vw - 88;
  const deckY = compact ? vh - 18 : vh - 17;
  return {
    transition: activeDrag !== null ? "none" : undefined,
    cursor: activeDrag !== null ? "grabbing" : "grab",
    "--popup-translate": `${-160 + dx}px ${-105 + dy}px`,
    "--popup-scale": `${scale}`,
    "--popup-rotate": "-1.5deg",
    "--popup-from-translate": `${deckX - vw * 0.5 - 160}px ${deckY - vh * restY - 105}px`,
    "--popup-from-scale": compact ? "0.65" : "1",
    "--popup-from-rotate": `${model.entryRotate}deg`,
  };
};

// The face of one index card, shared between the fanned deck and the drawn
// (dialog) view.
const CardFace = <M>(h: Html.H<M>, card: Project, index: number) =>
  h.div.style({ display: "contents" }).children(
    h.div
      .class("pointer-events-none absolute top-9 right-0 bottom-0 left-0")
      .style({
        backgroundImage:
          "repeating-linear-gradient(to bottom,transparent,transparent 21px,rgba(74,111,158,0.28) 21px,rgba(74,111,158,0.28) 22px)",
      }),
    h.div.class("relative box-border flex h-full flex-col").children(
      h.div
        .class("flex items-baseline justify-between px-4 pt-2 pb-[5px]")
        .style({ borderBottom: "1.5px solid rgba(190,74,60,0.55)" })
        .children(
          h.span
            .class("text-[10px] tracking-[0.14em] text-char-muted")
            .children("PROJECT"),
          h.span
            .class("font-display text-base text-char-faint")
            .children(`no.${index + 1}`),
        ),
      h.div
        .class("flex flex-1 flex-col gap-[7px] px-4 pt-3 pb-2.5")
        .children(
          h.div.class("flex items-center gap-3").children(
            card.image_url !== undefined
              ? h.div
                  .class(
                    "size-11 shrink-0 rounded-lg bg-contain bg-center bg-no-repeat",
                  )
                  .style({ backgroundImage: `url(${card.image_url})` })
              : null,
            h.span
              .class("font-display text-[28px] leading-none font-bold")
              .children(card.name),
            h.span
              .class(
                `tone-${statusTone(card.status)} ml-auto shrink-0 rounded-hand-sm border border-tone bg-tone-surface px-2 py-0.5 text-[10px] whitespace-nowrap text-tone`,
              )
              .children(
                card.status.charAt(0).toUpperCase() + card.status.slice(1),
              ),
          ),
          h.div
            .class("text-xs leading-relaxed text-char-default")
            .children(card.description),
          card.project_url !== undefined
            ? h.div
                .class("mt-auto font-display text-base text-char-muted")
                .children(
                  h.a
                    .attr("href", card.project_url)
                    .attr("target", "_blank")
                    .attr("rel", "noreferrer")
                    .class(
                      "underline decoration-line-default underline-offset-4 hover:text-char-default",
                    )
                    // Keep the deck's drag/return handlers from swallowing the click.
                    .on("pointerdown", () => undefined)
                    .on("keydown", () => undefined)
                    .children("link"),
                )
            : null,
        ),
    ),
  );

// A fanned deck of index cards pinned to the bottom-right corner of the
// viewport, one card per project. Dragging (or clicking/pressing Enter on) a
// card draws it into a Dialog centred on screen; flicking it away, clicking
// it, the backdrop, or pressing Escape returns it to the bottom of the deck.
export const ProjectDeck = Html.component({
  name: "ProjectDeck",
  props: Schema.Struct({ projects: Schema.Array(ProjectSchema) }),
  model: ProjectDeckModel,
  message: ProjectDeckMessage,
}).make({
  init: ($) => ({
    order: $.props.projects.map((_, index) => index),
    drawn: null,
    shown: 0,
    returning: null,
    returnPhase: "start",
    entryRotate: -8,
    drag: null,
    viewport: { width: 0, height: 0 },
  }),
  update: {
    PressedCard: ($, { index, x, y }) =>
      $.model.drawn !== null
        ? $.model
        : $.evolve({
            drag: {
              index,
              startX: x,
              startY: y,
              dx: 0,
              dy: 0,
              moved: false,
            },
          }),
    PressedPopup: ($, { x, y }) =>
      $.model.drawn === null
        ? $.model
        : $.evolve({
            drag: {
              index: $.model.drawn,
              startX: x,
              startY: y,
              dx: 0,
              dy: 0,
              moved: false,
            },
          }),
    MovedPointer: ($, { x, y }) => {
      const drag = $.model.drag;
      if (drag === null) return $.model;
      const dx = x - drag.startX;
      const dy = y - drag.startY;
      return $.evolve({
        drag: {
          index: drag.index,
          startX: drag.startX,
          startY: drag.startY,
          dx,
          dy,
          moved: drag.moved || Math.hypot(dx, dy) > 6,
        },
      });
    },
    ReleasedPointer: ($) => {
      const drag = $.model.drag;
      if (drag === null) return $.model;
      const drawn = $.model.drawn;
      if (drawn === drag.index) {
        if (!drag.moved || (drag.dx > 90 && drag.dy > 50)) {
          const next = beginReturn($.model);
          return $.set(next).run(
            HtmlCommand.waitForPaint(() =>
              ProjectDeckMessage.AdvancedReturnPhase(),
            ),
          );
        }
        return $.evolve({ drag: null });
      }
      if (!drag.moved || Math.hypot(drag.dx, drag.dy) > 140) {
        return $.evolve(drawFields($.model, drag.index));
      }
      return $.evolve({ drag: null });
    },
    ActivatedCard: ($, { index }) =>
      $.model.drawn !== null
        ? $.model
        : $.evolve(drawFields($.model, index)),
    RequestedClose: ($) => {
      const next = beginReturn($.model);
      if (next === $.model) return $.model;
      return $.set(next).run(
        HtmlCommand.waitForPaint(() =>
          ProjectDeckMessage.AdvancedReturnPhase(),
        ),
      );
    },
    AdvancedReturnPhase: ($) =>
      $.model.returning === null
        ? $.model
        : $.evolve({ returnPhase: "fly" }),
    ReturnedCardLanded: ($) => $.evolve({ returning: null }),
    MeasuredViewport: ($, { width, height }) =>
      $.evolve({ viewport: { width, height } }),
    ResizedViewport: ($, { width, height }) =>
      $.evolve({ viewport: { width, height } }),
  },
  subscriptions: ({ model }) => [
    model.returning !== null &&
      Subscription.make(
        "project-deck-return",
        Stream.fromEffect(
          Effect.sleep("420 millis").pipe(
            Effect.as(ProjectDeckMessage.ReturnedCardLanded()),
          ),
        ),
      ),
  ],
  view: (h, model) => {
    const shownCard = h.props.projects[model.shown];

    return h.div
      .onMount(
        WindowTracker().pipe(Mount.map(trackerToMessage)),
      )
      .children(
        h.div
          .attr("aria-hidden", "true")
          .class(
            "pointer-events-none fixed right-[54px] bottom-[200px] z-[41] hidden -rotate-6 font-hand text-xl text-char-muted transition-opacity duration-300 lg:block",
          )
          .style({ opacity: model.drawn === null ? "1" : "0" })
          .children("draw a card ↘"),
        h.props.projects.map((card, index) =>
          h.div
            .key(card.name)
            .attr("role", "button")
            .attr("tabindex", "0")
            .attr("aria-label", `Project card: ${card.name}`)
            .attr("aria-expanded", model.drawn === index ? "true" : "false")
            .on(
              "pointerdown",
              ({ x, y }) =>
                ProjectDeckMessage.PressedCard({ index, x, y }),
              { preventDefault: true },
            )
            .on(
              "keydown",
              ({ key }) =>
                key === "Enter" || key === " "
                  ? ProjectDeckMessage.ActivatedCard({ index })
                  : undefined,
              { preventDefault: true },
            )
            .class(
              cardTint(index),
              CARD_FRAME,
              "project-deck-card fixed right-[-110px] bottom-[-105px] cursor-pointer shadow-paper lg:right-[-72px] lg:bottom-[-88px]",
              model.drawn === index ? "invisible" : false,
            )
            .style(deckCardStyle(model, index))
            .children(CardFace(h, card, index)),
        ),
        Dialog(h, {
          props: { open: model.drawn !== null },
          onEmit: {
            RequestedOpen: () => undefined,
            RequestedClose: () => ProjectDeckMessage.RequestedClose(),
            Settled: () => undefined,
          },
          view: (dialog) =>
            h.div.style({ display: "contents" }).children(
              dialog.portal(h.div)?.children(
                dialog.backdrop(
                  h.div.class(
                    "fixed inset-0 z-[60] cursor-pointer",
                  ),
                ),
                dialog
                  .popup(
                    h.div
                      .class(
                        cardTint(model.shown),
                        CARD_FRAME,
                        "paper-popup paper-popup-instant-exit fixed top-1/2 left-1/2 z-[70] shadow-[0_30px_70px_rgba(26,26,26,0.35)] outline-none lg:top-[46%]",
                      )
                      .style(drawnCardStyle(model))
                      .on(
                        "pointerdown",
                        ({ x, y }) =>
                          ProjectDeckMessage.PressedPopup({ x, y }),
                        { preventDefault: true },
                      ),
                  )
                  .children(
                    dialog
                      .title(h.h2.class("sr-only"))
                      .children(`Project: ${shownCard.name}`),
                    CardFace(h, shownCard, model.shown),
                  ),
              ),
            ),
        }),
      );
  },
});
