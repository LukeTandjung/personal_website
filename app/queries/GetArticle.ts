import { Effect, Schema } from "effect";
import { Query } from "effect/ui";

export class ArticleError extends Schema.TaggedError<ArticleError>()(
  "ArticleError",
  {
    kind: Schema.Literals(["fetch", "extract", "transform"]),
  },
) {}

export class GetArticle extends Query.Service<GetArticle>()(
  "articles/GetArticle",
  {
    args: { index: Schema.Number, part: Schema.Number },
    success: Schema.String,
    error: ArticleError,
    staleTime: "Infinity",
    server: false,
  },
) {
  static readonly layer = this.toLayer(({ index, part }) =>
    Effect.gen(function* () {
      const response = yield* Effect.tryPromise({
        try: () => fetch(`/articles/${index}/${part}/main.html`),
        catch: () => new ArticleError({ kind: "fetch" }),
      });
      if (!response.ok) {
        return yield* new ArticleError({ kind: "fetch" });
      }
      const html = yield* Effect.tryPromise({
        try: () => response.text(),
        catch: () => new ArticleError({ kind: "extract" }),
      });
      return yield* Effect.try({
        try: () => {
          const parser = new DOMParser();
          const document = parser.parseFromString(html, "text/html");
          return document.body && document.body.innerHTML
            ? document.body.innerHTML
            : html;
        },
        catch: () => new ArticleError({ kind: "transform" }),
      });
    }),
  );
}
