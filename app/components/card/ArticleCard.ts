import type { Html } from "effect/ui/html";
import { AppRoute } from "routes";
import type { Article } from "types";

// One row in the Articles list: title + description on the left, reading
// metadata on the right, separated by ruled pencil lines.
export const ArticleCard = <M>(h: Html.H<M>, article: Article) =>
  h.a
    .attr(
      "href",
      AppRoute.Article.href({
        params: {
          index: article.article_index,
          part: article.parts[0] ?? 0,
        },
      }),
    )
    .class(
      "grid grid-cols-1 gap-2 border-b border-line-subtle px-1 py-4 !text-char-default hover:bg-paper-bg-light hover:!opacity-100 sm:grid-cols-[1fr_170px] sm:gap-5 sm:px-2 sm:py-[18px]",
    )
    .children(
      h.span.children(
        h.span.class("mb-1 block font-semibold").children(article.title),
        h.span
          .class("block text-sm text-pretty text-char-muted")
          .children(article.description),
      ),
      h.span
        .class("text-left text-xs text-char-faint sm:text-right")
        .children(article.meta_data),
    );
