import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { orderField, slugField, videoGroup } from "../fields";
import { revalidateHooks } from "../hooks/revalidate";

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Filmography" },
  admin: {
    useAsTitle: "title",
    group: "Content",
    defaultColumns: ["title", "year", "category", "status", "featured"],
    preview: (doc) => `/work/${doc.slug}`,
  },
  access: contentAccess,
  hooks: revalidateHooks,
  versions: { maxPerDoc: 20 },
  defaultSort: "-year",
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    orderField,
    { name: "featured", type: "checkbox", admin: { position: "sidebar", description: "Show in Selected work on the home page." } },
    {
      type: "tabs",
      tabs: [
        {
          label: "Details",
          fields: [
            {
              type: "row",
              fields: [
                { name: "year", type: "number", required: true },
                {
                  name: "category",
                  type: "select",
                  required: true,
                  options: [
                    { label: "Film", value: "film" },
                    { label: "Web Series", value: "web-series" },
                    { label: "Television", value: "tv" },
                    { label: "Commercial", value: "ad" },
                    { label: "Music Video", value: "music-video" },
                  ],
                },
                {
                  name: "status",
                  type: "select",
                  required: true,
                  defaultValue: "released",
                  options: [
                    { label: "Released", value: "released" },
                    { label: "Upcoming", value: "upcoming" },
                  ],
                },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "role", type: "text", required: true, admin: { description: "Character name" } },
                { name: "director", type: "text" },
                { name: "production", type: "text" },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "genre", type: "text", hasMany: true },
                { name: "releaseDate", type: "date", admin: { condition: (_, s) => s?.status === "upcoming", description: "Release date for upcoming projects." } },
              ],
            },
            { name: "logline", type: "textarea", required: true, admin: { description: "One-sentence summary (also the default SEO description)." } },
            {
              name: "synopsis",
              type: "array",
              labels: { singular: "Paragraph", plural: "Synopsis" },
              fields: [{ name: "text", type: "textarea", required: true }],
            },
          ],
        },
        {
          label: "Media",
          fields: [
            {
              type: "row",
              fields: [
                { name: "poster", type: "upload", relationTo: "media", required: true, admin: { description: "2:3 portrait poster" } },
                { name: "backdrop", type: "upload", relationTo: "media", required: true, admin: { description: "16:9 key art" } },
              ],
            },
            { name: "stills", type: "upload", relationTo: "media", hasMany: true },
            videoGroup("trailer", "Trailer", { loop: true }),
          ],
        },
      ],
    },
  ],
};
