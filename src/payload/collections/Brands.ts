import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { orderField } from "../fields";
import { revalidateHooks } from "../hooks/revalidate";

export const Brands: CollectionConfig = {
  slug: "brands",
  labels: { singular: "Brand", plural: "Brands" },
  admin: { useAsTitle: "name", group: "Content", defaultColumns: ["name", "campaign", "year", "featured"] },
  access: contentAccess,
  hooks: revalidateHooks,
  defaultSort: "order",
  fields: [
    { name: "name", type: "text", required: true },
    {
      type: "row",
      fields: [
        { name: "campaign", type: "text" },
        { name: "year", type: "number" },
      ],
    },
    { name: "description", type: "textarea" },
    { name: "image", type: "upload", relationTo: "media" },
    {
      name: "featured",
      type: "checkbox",
      admin: { position: "sidebar", description: "Featured campaigns get a large card; the rest scroll in the logo marquee." },
    },
    orderField,
  ],
};
