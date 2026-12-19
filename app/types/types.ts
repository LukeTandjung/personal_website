import { Schema } from "effect";

export const ToneSchema = Schema.Literals(["info", "success", "warning", "danger"]);
export type Tone = typeof ToneSchema.Type;

export const SectionNameSchema = Schema.Literals(["about", "articles", "contacts"]);
export type SectionName = typeof SectionNameSchema.Type;

export const SectionSchema = Schema.Struct({
  name: SectionNameSchema,
});
export type Section = typeof SectionSchema.Type;

export const ToolNameSchema = Schema.Literals(["back", "next", "menu"]);
export type ToolName = typeof ToolNameSchema.Type;

export const ToolSchema = Schema.Struct({
  name: ToolNameSchema,
});
export type Tool = typeof ToolSchema.Type;

export const ContactSchema = Schema.Struct({
  name: Schema.String,
  href: Schema.String,
});
export type Contact = typeof ContactSchema.Type;

export const PhotoPositionSchema = Schema.Struct({
  top: Schema.optional(Schema.String),
  left: Schema.optional(Schema.String),
  right: Schema.optional(Schema.String),
});
export type PhotoPosition = typeof PhotoPositionSchema.Type;

export const PhotoSchema = Schema.Struct({
  src: Schema.String,
  caption: Schema.String,
  width: Schema.Number,
  rotate: Schema.Number,
  inline: Schema.optional(Schema.Boolean),
  position: Schema.optional(PhotoPositionSchema),
});
export type Photo = typeof PhotoSchema.Type;

export const ProjectStatusSchema = Schema.Literals(["in progress", "live", "discontinued"]);
export type ProjectStatus = typeof ProjectStatusSchema.Type;

export const ProjectSchema = Schema.Struct({
  name: Schema.String,
  status: ProjectStatusSchema,
  image_url: Schema.optional(Schema.String),
  description: Schema.String,
  project_url: Schema.optional(Schema.String),
});
export type Project = typeof ProjectSchema.Type;

export const ArticleSchema = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  meta_data: Schema.String,
  article_index: Schema.Number,
  parts: Schema.Array(Schema.Number),
});
export type Article = typeof ArticleSchema.Type;

export const CommonSchema = Schema.Struct({
  nav: Schema.Array(SectionSchema),
  tool: Schema.Array(ToolSchema),
  contacts: Schema.Array(ContactSchema),
  introduction: Schema.Array(Schema.String),
  interests: Schema.Array(Schema.String),
  books: Schema.Array(Schema.String),
  projects: Schema.Array(ProjectSchema),
  photos: Schema.Array(PhotoSchema),
  articles: Schema.Array(ArticleSchema),
});
export type Common = typeof CommonSchema.Type;
