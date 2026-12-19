import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { SetArticleHtml, ToolBar } from "components";
import { commonEn } from "locales";
import { GetArticle } from "queries";
import { AppNavigation } from "routes";

const ArticleMessage = UiSchema.TaggedEnum({
  ClickedMenu: {},
  ClickedBack: {},
  ClickedNext: {},
});

const ARTICLE_CARD_CLASS =
  "typst-article w-full max-w-[860px] rounded-lg border border-line-default bg-paper-bg bg-[url(/assets/design/paper_texture_4k.png)] bg-[length:1200px_auto] bg-blend-multiply p-4 opacity-[0.97] shadow-lift sm:p-5";

const errorMessage = (kind: "fetch" | "extract" | "transform"): string => {
  switch (kind) {
    case "fetch":
      return "This article either does not exist, or the corresponding part of this article has not been published yet, Stay tuned!";
    case "extract":
      return "There was a problem extracting the text of the article.";
    case "transform":
      return "There was a problem transforming the text of the article.";
  }
};

const ArticlePageDef = Html.component({
  name: "ArticlePage",
  props: Schema.Struct({ index: Schema.Number, part: Schema.Number }),
  model: Schema.Null,
  message: ArticleMessage,
  queries: {
    article: {
      query: GetArticle,
      args: ({ props }) => ({ index: props.index, part: props.part }),
    },
  },
}).make({
  init: () => null,
  update: {
    ClickedMenu: ($) =>
      $.run(AppNavigation.Home.push().pipe(Command.asNoop)),
    ClickedBack: ($) =>
      $.run(
        AppNavigation.Article.push({
          params: { index: $.props.index, part: $.props.part - 1 },
        }).pipe(Command.asNoop),
      ),
    ClickedNext: ($) =>
      $.run(
        AppNavigation.Article.push({
          params: { index: $.props.index, part: $.props.part + 1 },
        }).pipe(Command.asNoop),
      ),
  },
  view: (h) => {
    const article = commonEn.articles.find(
      (entry) => entry.article_index === h.props.index,
    );
    const parts = article?.parts ?? [];
    const canGoBack = parts.length > 0 && h.props.part !== parts[0];
    const canGoNext =
      parts.length > 0 && h.props.part !== parts[parts.length - 1];

    const content = AsyncResult.matchWithError(h.queries.article, {
      onInitial: () => null,
      onError: (error) =>
        h.div
          .attr("id", "article-content-card")
          .class(ARTICLE_CARD_CLASS)
          .children(h.p.children(errorMessage(error.kind))),
      onDefect: () =>
        h.div
          .attr("id", "article-content-card")
          .class(ARTICLE_CARD_CLASS)
          .children(h.p.children("There was a problem loading the article.")),
      onSuccess: ({ value }) =>
        h.div
          .attr("id", "article-content-card")
          .class(ARTICLE_CARD_CLASS)
          .onMount(SetArticleHtml({ html: value })),
    });

    return h.div.class("min-h-dvh").children(
      h.div.class("fixed inset-0 z-0 bg-[#2a68a6]").children(
        h.img
          .attr("src", "/assets/site/sky.webp")
          .attr("alt", "")
          .class("absolute bottom-0 left-0 block h-auto w-full"),
      ),
      h.div
        .class(
          "relative z-[1] flex min-h-dvh flex-col items-center justify-start gap-3 p-3 sm:gap-4 sm:p-6",
        )
        .children(
          ToolBar(h, {
            commonEn,
            canGoBack,
            canGoNext,
            onTool: (name) => {
              switch (name) {
                case "menu":
                  return ArticleMessage.ClickedMenu();
                case "back":
                  return ArticleMessage.ClickedBack();
                case "next":
                  return ArticleMessage.ClickedNext();
              }
            },
          }),
          content,
        ),
    );
  },
});

export const ArticlePage = ArticlePageDef.pipe(
  Component.provide(GetArticle.layer),
);
