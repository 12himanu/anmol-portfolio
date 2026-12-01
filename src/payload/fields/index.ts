import type { Field } from "payload";

/** Manual sort order (lower comes first) */
export const orderField: Field = {
  name: "order",
  type: "number",
  defaultValue: 0,
  admin: { position: "sidebar", description: "Lower numbers appear first." },
};

/** URL-safe slug, generated from the title when left empty */
export const slugField = (from = "title"): Field => ({
  name: "slug",
  type: "text",
  unique: true,
  index: true,
  admin: { position: "sidebar", description: `Used in the page address. Leave empty to generate from the ${from}.` },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const source = (value as string) || (data?.[from] as string) || "";
        return source
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[^\w\s-]/g, "")
          .trim()
          .replace(/[\s_]+/g, "-")
          .replace(/-+/g, "-");
      },
    ],
  },
});

/** Self-hosted video + optional lighter cuts, or a YouTube id */
export const videoGroup = (name: string, label: string, opts: { mobile?: boolean; loop?: boolean } = {}): Field => ({
  name,
  label,
  type: "group",
  fields: [
    {
      type: "row",
      fields: [
        { name: "video", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } }, admin: { description: "Full video (MP4, H.264)." } },
        { name: "preview", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } }, admin: { description: "Short muted loop for hover / inline previews (≈5s, 360p)." } },
      ],
    },
    {
      type: "row",
      fields: [
        ...(opts.loop
          ? [{ name: "loop", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } }, admin: { description: "Ambient 720p background loop." } } as Field]
          : []),
        ...(opts.mobile
          ? [{ name: "mobile", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } }, admin: { description: "Portrait (9:16) cut for phones." } } as Field]
          : []),
      ],
    },
    {
      type: "row",
      fields: [
        { name: "youtubeId", label: "YouTube ID", type: "text", admin: { description: "Alternative to an uploaded file, e.g. dQw4w9WgXcQ" } },
        { name: "duration", type: "text", admin: { description: "Shown on cards, e.g. 2:45" } },
      ],
    },
  ],
});
