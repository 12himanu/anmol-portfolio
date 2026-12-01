import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { revalidateHooks } from "../hooks/revalidate";

export const Press: CollectionConfig = {
  slug: "press",
  labels: { singular: "Press item", plural: "Press coverage" },
  admin: { useAsTitle: "title", group: "Press", defaultColumns: ["title", "outlet", "date", "kind"] },
  access: contentAccess,
  hooks: revalidateHooks,
  defaultSort: "-date",
  fields: [
    { name: "title", type: "text", required: true },
    {
      type: "row",
      fields: [
        { name: "outlet", type: "text", required: true },
        { name: "date", type: "date", required: true },
        {
          name: "kind",
          type: "select",
          required: true,
          defaultValue: "article",
          options: [
            { label: "Article", value: "article" },
            { label: "Interview", value: "interview" },
            { label: "Video", value: "video" },
          ],
        },
      ],
    },
    { name: "url", type: "text", required: true },
    { name: "quote", type: "textarea" },
  ],
};
