import type { CollectionConfig } from "payload";
import { admins, anyone, loggedIn } from "../access";
import { revalidateHooks } from "../hooks/revalidate";
import { HOME_SECTIONS, PAGE_KEYS } from "../sections";

/**
 * Page settings: one document per page. Controls the page header copy, SEO and,
 * for the home page, which sections appear and in which order (drag to reorder).
 */
export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Page", plural: "Page settings" },
  admin: {
    useAsTitle: "label",
    group: "Settings",
    defaultColumns: ["label", "key", "updatedAt"],
    preview: (doc) => PAGE_KEYS.find((p) => p.value === doc.key)?.path ?? "/",
  },
  access: { read: anyone, create: admins, update: loggedIn, delete: admins },
  hooks: revalidateHooks,
  versions: { maxPerDoc: 20 },
  fields: [
    { name: "label", type: "text", required: true },
    {
      name: "key",
      type: "select",
      required: true,
      unique: true,
      options: PAGE_KEYS.map(({ label, value }) => ({ label, value })),
      admin: { position: "sidebar", description: "Which page these settings apply to." },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Header",
          fields: [
            {
              name: "header",
              type: "group",
              admin: { condition: (data) => data?.key !== "home" },
              fields: [
                { name: "eyebrow", type: "text" },
                {
                  name: "heading",
                  type: "text",
                  admin: { description: "Wrap a word in *asterisks* to set it in gold italics, e.g. Selected *work*" },
                },
                { name: "intro", type: "textarea" },
              ],
            },
            {
              name: "sections",
              label: "Home page sections",
              type: "array",
              admin: {
                condition: (data) => data?.key === "home",
                description: "Drag to reorder. Untick to hide a section. The hero is always first.",
                initCollapsed: true,
                components: { RowLabel: "/payload/components/SectionRowLabel#SectionRowLabel" },
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "section", type: "select", required: true, options: HOME_SECTIONS.map((s) => ({ ...s })) },
                    { name: "enabled", type: "checkbox", defaultValue: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
