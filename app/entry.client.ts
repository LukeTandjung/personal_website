import { Effect, Layer } from "effect";
import { Router } from "effect/ui";
import { BrowserRouter, HtmlHydrate } from "effect/ui/html";
import { App } from "./App";
import { AppRoute } from "./routes";

const container = document.getElementById("app");
const stateScript = document.getElementById("state");
if (container === null || stateScript === null) {
  throw new Error("Missing hydration container or state");
}

const state = JSON.parse(stateScript.textContent ?? "");

const Main = HtmlHydrate.hydrate(
  App,
  Router.props(AppRoute),
  container,
  state,
).pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute })));

Layer.launch(Main).pipe(Effect.runFork);
