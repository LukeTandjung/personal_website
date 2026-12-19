import { Effect, Schema } from "effect";
import { Command, Mount, UiSchema } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import {
  ArticleCard,
  Callout,
  NavBar,
  PolaroidPhoto,
  ProjectDeck,
  navRefs,
} from "components";
import { ScrollSpy } from "components/browser/ScrollSpy";
import { commonEn } from "locales";
import {
  SectionNameSchema,
  type Article,
  type Contact,
  type Photo,
  type SectionName,
} from "types";

const AboutSection = Html.ref("AboutSection", "header");
const ArticlesSection = Html.ref("ArticlesSection", "section");
const ContactsSection = Html.ref("ContactsSection", "footer");

const HomeMessage = UiSchema.TaggedEnum({
  ClickedNav: { name: SectionNameSchema },
  ChangedSection: { name: SectionNameSchema },
  ClickedMascot: {},
  CompletedMascotSpin: {},
  CompletedNav: {},
});

const SpinMascot = Command.make(
  "SpinMascot",
  {},
  () =>
    Effect.sleep("950 millis").pipe(
      Effect.as(HomeMessage.CompletedMascotSpin()),
    ),
);

const scrollToSection = (name: SectionName) => {
  const done = () => HomeMessage.CompletedNav();
  const options: Html.ScrollOptions = { behavior: "smooth", block: "start" };
  switch (name) {
    case "about":
      return HtmlCommand.scrollIntoView(AboutSection, done, options);
    case "articles":
      return HtmlCommand.scrollIntoView(ArticlesSection, done, options);
    case "contacts":
      return HtmlCommand.scrollIntoView(ContactsSection, done, options);
  }
};

const HomeModel = Schema.Struct({
  section: SectionNameSchema,
  spinning: Schema.Boolean,
});

export const HomePage = Html.component({
  name: "HomePage",
  model: HomeModel,
  message: HomeMessage,
}).make({
  init: () => ({ section: "about", spinning: false }),
  update: {
    ClickedNav: ($, { name }) =>
      $.evolve({ section: name })
        .run(
          HtmlCommand.blur(navRefs[name], () =>
            HomeMessage.CompletedNav(),
          ),
        )
        .run(scrollToSection(name)),
    ChangedSection: ($, { name }) =>
      $.model.section === name ? $.model : $.evolve({ section: name }),
    ClickedMascot: ($) =>
      $.model.spinning
        ? $.model
        : $.evolve({ spinning: true }).run(SpinMascot.make()),
    CompletedMascotSpin: ($) => $.evolve({ spinning: false }),
    CompletedNav: ($) => $.model,
  },
  view: (h, model) => {
    const pinned = commonEn.photos
      .map((photo: Photo, index: number) => ({ photo, index }))
      .filter(({ photo }) => photo.inline !== true);
    const inline = commonEn.photos
      .map((photo: Photo, index: number) => ({ photo, index }))
      .filter(({ photo }) => photo.inline === true);

    return h.div
      .class("min-h-dvh text-[15px] leading-normal")
      .onMount(
        ScrollSpy().pipe(
          Mount.map(({ name }) =>
            HomeMessage.ChangedSection({ name }),
          ),
        ),
      )
      .children(
        h.div.class("fixed inset-0 z-0 bg-[#2a68a6]").children(
          h.img
            .attr("src", "/assets/site/sky.webp")
            .attr("alt", "")
            .class(
              "absolute bottom-0 left-0 block h-auto w-full",
            ),
        ),
        h.div
          .class(
            "relative z-[1] mx-auto flex min-h-dvh w-full max-w-[920px] flex-col px-2 sm:px-4 lg:px-0",
          )
          .children(
            h.nav
              .class("h-20 sm:h-24")
              .attr("aria-hidden", "true"),
            h.div
              .class(
                "relative flex-1 origin-top border border-b-0 border-line-default bg-paper-bg bg-[url(/assets/design/paper_texture_4k.png)] bg-[length:1200px_auto] bg-blend-multiply opacity-[0.97] shadow-lift lg:rotate-[0.6deg]",
              )
              .children(
                h.div
                  .class(
                    "absolute top-0 right-8 -translate-y-full",
                  )
                  .children(
                    NavBar(h, {
                      commonEn,
                      section: { name: model.section },
                      onNav: (item) =>
                        HomeMessage.ClickedNav({ name: item.name }),
                    }),
                  ),
                h.div
                  .class(
                    "pointer-events-none absolute inset-0 hidden lg:block",
                  )
                  .children(
                    pinned.map(({ photo }) =>
                      PolaroidPhoto(h, {
                        key: `desktop-${photo.caption}`,
                        props: { photo },
                      }),
                    ),
                  ),
                h.main
                  .class(
                    "relative flex flex-col gap-14 px-4 pt-10 pb-36 sm:px-8 sm:pt-14 sm:pb-28 lg:gap-[72px] lg:pb-20",
                  )
                  .children(
                    h.header
                      .ref(AboutSection)
                      .attr("id", "about")
                      .class(
                        "grid grid-cols-1 items-start gap-9 md:grid-cols-[5fr_4fr] md:gap-12",
                      )
                      .children(
                        h.div
                          .class("flex flex-col gap-8")
                          .children(
                            h.h1
                              .class(
                                "font-display text-5xl leading-[1.08] font-normal tracking-[0.01em] text-char-default sm:text-[56px]",
                              )
                              .children(
                                "I'm Luke",
                                h.span
                                  .class("text-paper-red")
                                  .children("."),
                              ),
                            h.div
                              .class("md:hidden")
                              .children(
                                h.p
                                  .class(
                                    "mb-3.5 text-pretty text-char-default",
                                  )
                                  .children(
                                    commonEn.introduction[0],
                                  ),
                                h.p
                                  .class(
                                    "text-pretty text-char-muted",
                                  )
                                  .children(
                                    commonEn.introduction[1],
                                  ),
                              ),
                            Callout(h, {
                              tone: "info",
                              rotate: -3,
                              className:
                                "w-full max-w-[280px]",
                              children: [
                                h.h3
                                  .class(
                                    "mb-2 font-display text-[15px] font-normal",
                                  )
                                  .children(
                                    "Technical interests",
                                  ),
                                h.ul
                                  .class(
                                    "flex list-none flex-col gap-1.5 text-sm",
                                  )
                                  .children(
                                    commonEn.interests.map(
                                      (interest: string) =>
                                        h.li
                                          .key(interest)
                                          .children(
                                            `· ${interest}`,
                                          ),
                                    ),
                                  ),
                              ],
                            }),
                            h.div
                              .class(
                                "flex flex-wrap items-end justify-center gap-6 sm:justify-end",
                              )
                              .children(
                                inline.map(({ photo }) =>
                                  PolaroidPhoto(h, {
                                    key: `inline-${photo.caption}`,
                                    props: { photo },
                                  }),
                                ),
                              ),
                          ),
                        h.div
                          .class("pt-0 md:pt-3.5")
                          .children(
                            h.div
                              .class("hidden md:block")
                              .children(
                                h.p
                                  .class(
                                    "mb-3.5 text-pretty text-char-default",
                                  )
                                  .children(
                                    commonEn.introduction[0],
                                  ),
                                h.p
                                  .class(
                                    "text-pretty text-char-muted",
                                  )
                                  .children(
                                    commonEn.introduction[1],
                                  ),
                                h.div.class("h-14"),
                              ),
                            Callout(h, {
                              tone: "warning",
                              rotate: 2,
                              className:
                                "w-full max-w-[280px]",
                              children: [
                                h.h3
                                  .class(
                                    "mb-2 font-display text-base font-normal",
                                  )
                                  .children(
                                    "Recommended books",
                                  ),
                                h.ul
                                  .class(
                                    "flex list-none flex-col gap-1.5 text-[13px]",
                                  )
                                  .children(
                                    commonEn.books.map(
                                      (book: string) =>
                                        h.li
                                          .key(book)
                                          .children(
                                            `· ${book}`,
                                          ),
                                    ),
                                  ),
                              ],
                            }),
                            h.div
                              .class(
                                "relative mt-7 h-32 overflow-visible md:mt-0 md:h-0",
                              )
                              .children(
                                h.div
                                  .class(
                                    "absolute top-0 left-0 flex items-start gap-3.5 md:top-11",
                                  )
                                  .children(
                                    h.img
                                      .attr(
                                        "src",
                                        "/assets/site/stardust.png",
                                      )
                                      .attr(
                                        "alt",
                                        "stardust, the site mascot",
                                      )
                                      .on(
                                        "click",
                                        HomeMessage.ClickedMascot(),
                                      )
                                      .class(
                                        "pointer-events-auto mt-[26px] h-auto w-[72px] shrink-0 cursor-pointer sm:w-[88px]",
                                      )
                                      .style({
                                        transition:
                                          model.spinning
                                            ? "transform 0.9s cubic-bezier(0.34,1.2,0.4,1)"
                                            : "none",
                                        transform: `rotate(${model.spinning ? 356 : -4}deg)`,
                                      }),
                                    h.span
                                      .class(
                                        "relative inline-block max-w-[190px] -rotate-2 font-hand text-base text-char-muted sm:max-w-[220px] sm:text-[17px]",
                                      )
                                      .children(
                                        h.span
                                          .class(
                                            "inline-block transition-opacity duration-250",
                                          )
                                          .style({
                                            opacity:
                                              model.spinning
                                                ? "0"
                                                : "1",
                                          })
                                          .children(
                                            "stardust hopes you enjoy your stay in this site!",
                                          ),
                                        h.span
                                          .class(
                                            "absolute top-0 left-0 text-lg whitespace-nowrap transition-opacity duration-250",
                                          )
                                          .style({
                                            opacity:
                                              model.spinning
                                                ? "1"
                                                : "0",
                                          })
                                          .children(
                                            "weeeee!",
                                          ),
                                      ),
                                  ),
                              ),
                          ),
                      ),
                    h.div
                      .class(
                        "flex flex-wrap items-end justify-center gap-8 lg:hidden",
                      )
                      .attr("aria-label", "Photo gallery")
                      .children(
                        pinned.map(({ photo }) =>
                          PolaroidPhoto(h, {
                            key: `mobile-${photo.caption}`,
                            props: {
                              photo: {
                                ...photo,
                                inline: true,
                              },
                            },
                          }),
                        ),
                      ),
                    h.section
                      .ref(ArticlesSection)
                      .attr("id", "articles")
                      .children(
                        h.div
                          .class(
                            "mb-2 flex flex-col items-start gap-1 border-b border-line-default pb-2 sm:flex-row sm:items-baseline sm:gap-3.5",
                          )
                          .children(
                            h.h2
                              .class(
                                "font-display text-[30px] leading-none font-normal text-char-default sm:text-[32px]",
                              )
                              .children("Articles"),
                            h.span
                              .class(
                                "text-sm text-char-faint",
                              )
                              .children(
                                "software, math, random thoughts",
                              ),
                          ),
                        h.div
                          .class("flex flex-col")
                          .children(
                            commonEn.articles.map(
                              (article: Article) =>
                                ArticleCard(
                                  h,
                                  article,
                                ).key(article.title),
                            ),
                          ),
                      ),
                    h.footer
                      .ref(ContactsSection)
                      .attr("id", "contacts")
                      .class(
                        "flex flex-col items-start gap-4 border-t border-line-default pt-7 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-6",
                      )
                      .children(
                        h.span
                          .class(
                            "font-display text-2xl text-char-default",
                          )
                          .children("Say hello"),
                        h.div
                          .class("flex gap-5 text-sm")
                          .children(
                            commonEn.contacts.map(
                              ({ name, href }: Contact) =>
                                h.a
                                  .key(name)
                                  .attr("href", href)
                                  .children(name),
                            ),
                          ),
                        h.span
                          .class(
                            "text-xs text-char-faint sm:ml-auto",
                          )
                          .children("- luke taylor says hi"),
                      ),
                  ),
              ),
          ),
        ProjectDeck(h, {
          props: { projects: commonEn.projects },
        }),
      );
  },
});
