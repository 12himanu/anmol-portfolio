import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { orderField } from "../fields";
import { revalidateHooks } from "../hooks/revalidate";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "Photo", plural: "Gallery" },
  admin: { useAsTitle: "caption", group: "Content", defaultColumns: ["caption", "category", "order"] },
  access: contentAccess,
  hooks: revalidateHooks,
  defaultSort: "order",
  fields: [
    { name: "image", type: "upload", relationTo: "media", required: true },
    { name: "caption", type: "text" },
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "Headshot", value: "headshot" },
        { label: "Film still", value: "still" },
        { label: "Behind the scenes", value: "bts" },
        { label: "Event", value: "event" },
      ],
    },
    orderField,
  ],
};
