import type { Html } from "effect/ui/html";
import { Toolbar } from "effect/ui/kit";
import type { Common, ToolName } from "types";
import { ArrowLeftIcon, ArrowRightIcon, MenuIcon } from "../icons";

const labelOf = (name: ToolName): string => {
  switch (name) {
    case "back":
      return "Previous article part";
    case "next":
      return "Next article part";
    case "menu":
      return "Back to home";
  }
};

export const ToolBar = <M>(
  h: Html.H<M>,
  options: {
    readonly commonEn: Common;
    readonly canGoBack: boolean;
    readonly canGoNext: boolean;
    readonly onTool: (name: ToolName) => M;
  },
) => {
  const visible = options.commonEn.tool.filter(({ name }) => {
    if (name === "back") return options.canGoBack;
    if (name === "next") return options.canGoNext;
    return true;
  });

  return h.nav
    .attr("id", "tool-bar")
    .class(
      "sticky top-3 z-50 flex h-12 w-full max-w-[860px] shrink-0 items-start justify-start sm:top-6",
    )
    .children(
      Toolbar(h, {
        props: {
          items: visible.map(({ name }) => ({
            value: name,
            group: "tools",
          })),
          groups: [{ value: "tools" }],
        },
        view: (toolbar) =>
          toolbar
            .root(
              h.div.class(
                "flex items-center gap-2 rounded-lg bg-paper-bg-light p-1.5 shadow-paper sm:gap-4 sm:px-3 sm:py-2",
              ),
            )
            .children(
              toolbar
                .group({
                  element: h.div.class(
                    "flex items-center gap-1 p-0 sm:gap-4",
                  ),
                  value: "tools",
                })
                .children(
                  visible.map(({ name }) => {
                    const iconClass =
                      "size-5 text-char-default hover:text-paper-blue sm:size-4";
                    const icon =
                      name === "back"
                        ? ArrowLeftIcon(h, iconClass)
                        : name === "next"
                          ? ArrowRightIcon(h, iconClass)
                          : MenuIcon(h, iconClass);
                    return toolbar
                      .button({ element: h.button, value: name })
                      .attr("aria-label", labelOf(name))
                      .on("click", options.onTool(name))
                      .class(
                        "flex size-10 items-center justify-center rounded-sm bg-paper-bg-light p-0 hover:bg-paper-bg sm:h-auto sm:w-auto sm:px-2 sm:py-1",
                      )
                      .children(icon);
                  }),
                ),
            ),
      }),
    );
};
