import type { Html } from "effect/ui/html";

// "cartoon-hamburger-menu-icon" from
// https://koboyo.com/icons/cartoon-hamburger-menu-icon
// (free for commercial use, no attribution)
export const MenuIcon = <M>(h: Html.H<M>, className: string) =>
  h.svg
    .class(className)
    .attrs({
      xmlns: "http://www.w3.org/2000/svg",
      fill: "currentColor",
      viewBox: "0 -25.5 220 220",
      "aria-hidden": "true",
    })
    .children(
      h.g.attr("transform", "translate(0,169) scale(0.1,-0.1)").children(
        h.path.attr(
          "d",
          "M254 1500 c-11 -4 -33 -22 -47 -40 -22 -26 -27 -41 -27 -87 0 -51 3 -59 35 -89 27 -25 46 -34 87 -38 29 -4 409 -5 843 -4 757 3 791 4 818 22 58 39 77 138 36 190 -46 59 -5 56 -901 55 -453 0 -832 -4 -844 -9z M254 966 c-50 -22 -74 -61 -74 -121 0 -61 24 -99 76 -121 51 -21 1639 -21 1689 0 51 22 77 69 72 133 -4 59 -24 88 -74 109 -47 20 -1643 20 -1689 0z M264 439 c-48 -14 -76 -51 -82 -109 -6 -63 11 -104 53 -130 32 -20 49 -20 865 -20 752 0 835 2 860 16 38 23 60 64 60 114 0 53 -22 95 -63 117 -30 17 -89 18 -847 20 -459 1 -828 -3 -846 -8z",
        ),
      ),
    );
