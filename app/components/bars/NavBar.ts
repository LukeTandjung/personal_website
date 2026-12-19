import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import type { Common, Section, SectionName } from "types";

export const navRefs = {
  about: Html.ref("NavAbout", "a"),
  articles: Html.ref("NavArticles", "a"),
  contacts: Html.ref("NavContacts", "a"),
};

const tintOf = (name: SectionName): string => {
  switch (name) {
    case "about":
      return "bg-tint-yellow";
    case "articles":
      return "bg-tint-blue";
    case "contacts":
      return "bg-tint-green";
  }
};

// Paper folder links hanging off the top edge of the paper sheet.
export const NavBar = <M>(
  h: Html.H<M>,
  options: {
    readonly commonEn: Common;
    readonly section: Section;
    readonly onNav: (item: Section) => M;
  },
) =>
  h.nav.attr("aria-label", "Page sections").children(
    h.ul
      .class("flex items-end gap-[3px] px-1 font-mono text-[13px] sm:px-2")
      .children(
        options.commonEn.nav.map((item) => {
          const active = options.section.name === item.name;
          return h.li.key(item.name).children(
            h.a
              .ref(navRefs[item.name])
              .attr("href", `#${item.name}`)
              .attr("aria-current", active ? "location" : undefined)
              .on("click", options.onNav(item), { preventDefault: true })
              .class(
                tintOf(item.name),
                "texture-grain flex min-h-11 cursor-pointer items-center rounded-tab border border-line-default !text-char-default transition-all hover:!opacity-100 sm:min-h-0 sm:hover:pt-2 sm:hover:pb-[7px]",
                active
                  ? "-mb-px border-b-transparent px-4 pt-2 pb-[7px] font-bold opacity-100 shadow-[0_-1px_2px_rgba(85,85,85,0.1)] sm:px-[18px]"
                  : "px-3 pt-[5px] pb-1 font-normal opacity-75 sm:px-3.5",
              )
              .children(item.name),
          );
        }),
      ),
  );
