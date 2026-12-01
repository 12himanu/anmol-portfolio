import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { orderField } from "../fields";
import { revalidateHooks } from "../hooks/revalidate";

const videoOnly = { mimeType: { contains: "video" } };

export const Videos: CollectionConfig = {
  slug: "videos",
  labels: { singular: "Video", plural: "Videos" },
  admin: {
    useAsTitle: "title",
    group: "Content",
    defaultColumns: ["title", "category", "year", "featured"],
    description: "Showreel, campaign films and behind the scenes. Project trailers are added on the project itself and appear on the Videos page automatically.",
  },
  access: contentAccess,
  hooks: revalidateHooks,
  defaultSort: "order",
  fields: [
    { name: "title", type: "text", required: true },
    { name: "subtitle", type: "text" },
    orderField,
    { name: "featured", type: "checkbox", defaultValue: true, admin: { position: "sidebar", description: "Show in the home Watch section." } },
    {
      type: "row",
      fields: [
        {
          name: "category",
          type: "select",
          required: true,
          options: [
            { label: "Showreel", value: "showreel" },
            { label: "Trailer", value: "trailer" },
            { label: "Campaign", value: "campaign" },
            { label: "Music video", value: "music-video" },
            { label: "Behind the scenes", value: "bts" },
          ],
        },
        { name: "year", type: "number" },
        { name: "duration", type: "text" },
      ],
    },
    { name: "poster", type: "upload", relationTo: "media", required: true },
    {
      type: "row",
      fields: [
        { name: "video", type: "upload", relationTo: "media", filterOptions: videoOnly },
        { name: "preview", type: "upload", relationTo: "media", filterOptions: videoOnly, admin: { description: "Short muted loop" } },
      ],
    },
    { name: "youtubeId", label: "YouTube ID", type: "text", admin: { description: "Use instead of an uploaded video." } },
  ],
};
