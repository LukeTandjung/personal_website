import type { Html } from "effect/ui/html";

// "solid-arrow-left" from https://koboyo.com/icons/solid-arrow-left
// (free for commercial use, no attribution)
export const ArrowLeftIcon = <M>(h: Html.H<M>, className: string) =>
  h.svg
    .class(className)
    .attrs({
      xmlns: "http://www.w3.org/2000/svg",
      fill: "currentColor",
      viewBox: "0 -39.5 236.9 236.9",
      "aria-hidden": "true",
    })
    .children(
      h.g.attr("transform", "translate(0,158) scale(0.1,-0.1)").children(
        h.path.attr(
          "d",
          "M910 1377 c-54 -22 -586 -382 -644 -436 -39 -36 -86 -120 -86 -154 0 -75 67 -147 227 -242 54 -32 181 -113 283 -180 240 -157 270 -174 324 -181 42 -6 48 -4 81 29 46 46 46 81 0 212 -41 118 -42 131 -12 141 12 5 231 7 487 6 294 -1 482 2 511 9 29 7 57 22 75 40 l29 30 0 152 c0 172 -10 203 -75 242 -34 20 -47 20 -536 17 -440 -3 -502 -1 -513 12 -11 13 -9 28 8 85 12 38 21 96 21 129 0 55 -3 62 -31 86 -38 32 -76 33 -149 3z",
        ),
      ),
    );
