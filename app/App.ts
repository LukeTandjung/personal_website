import { Schema } from "effect";
import { Head, Router, UiSchema } from "effect/ui";
import { Html, HtmlHead } from "effect/ui/html";
import { ArticlePage } from "pages/ArticlePage";
import { HomePage } from "pages/HomePage";
import { AppRoute } from "routes";

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
});

const AppDef = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
}).make({
  init: ($) => ({ route: $.props.route }),
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),
  },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) =>
      AppMessage.ChangedRoute({ route }),
    ),
  ],
  head: ({ model }) =>
    AppRoute.match(model.route, {
      Home: () => [
        Head.title("Home - Luke"),
        HtmlHead.meta({
          name: "description",
          content: "Welcome to Luke's personal website!",
        }),
      ],
      Article: () => [
        Head.title("Articles - Luke"),
        HtmlHead.meta({
          name: "description",
          content: "These are Luke's articles",
        }),
      ],
      NotFound: () => [Head.title("Page not found - Luke")],
    }),
  view: (h, { route }) =>
    h.div.class("root").children(
      AppRoute.match(route, {
        Home: (current) =>
          HomePage(h, { key: AppRoute.printPath(current) }),
        Article: (current) =>
          ArticlePage(h, {
            props: {
              index: current.params.index,
              part: current.params.part,
            },
          }),
        NotFound: () =>
          h.main.class("container mx-auto p-4 pt-16").children(
            h.h1.children("404"),
            h.p.children("The requested page could not be found."),
          ),
      }),
    ),
});

export const App = AppDef;
