import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { revalidateHooks } from "../hooks/revalidate";

export const Awards: CollectionConfig = {
  slug: "awards",
  labels: { singular: "Award", plural: "Awards" },
  admin: { useAsTitle: "title", group: "Press", defaultColumns: ["title", "event", "year", "result"] },
  access: contentAccess,
  hooks: revalidateHooks,
  defaultSort: "-year",
  fields: [
    { name: "title", type: "text", required: true },
    {
      type: "row",
      fields: [
        { name: "event", type: "text", required: true },
        { name: "year", type: "number", required: true },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "project", type: "text" },
        {
          name: "result",
          type: "select",
          required: true,
          defaultValue: "won",
          options: [
            { label: "Won", value: "won" },
            { label: "Nominated", value: "nominated" },
          ],
        },
      ],
    },
  ],
};
