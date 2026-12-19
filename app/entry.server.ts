import { document } from "virtual:effect/ui/document";
import { App } from "./App";
import { commonEn } from "./locales";
import { layerHttp } from "effect/ui/html/HtmlServerHttp";
import { AppRoute } from "./routes";

export default layerHttp(App, {
  routes: AppRoute,
  budget: "300 millis",
  document,
});

export const prerender: ReadonlyArray<string> = [
  "/",
  ...commonEn.articles.flatMap(({ article_index, parts }) =>
    parts.map((part) => `/articles/${article_index}/part/${part}`),
  ),
  "/404",
];
