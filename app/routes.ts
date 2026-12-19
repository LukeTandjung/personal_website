import { Schema } from "effect";
import { Route, Router } from "effect/ui";

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Article: Route.make("/articles/:index/part/:part", {
    params: { index: Schema.Number, part: Schema.Number },
  }),
  NotFound: Route.make("/*"),
});

export type AppRoute = typeof AppRoute.Type;
export type ArticleRoute = typeof AppRoute.cases.Article.Type;

export const AppNavigation = Router.navigable(AppRoute);
