import type { CollectionConfig } from "payload";
import { admins, loggedIn } from "../access";
import { ENQUIRY_TYPES } from "../sections";

/**
 * Messages sent through the website's contact form. Created only by the site's server action
 * (src/app/(frontend)/contact/actions.ts), never through the public API.
 */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  labels: { singular: "Enquiry", plural: "Enquiries" },
  admin: {
    useAsTitle: "name",
    group: "Inbox",
    defaultColumns: ["name", "type", "company", "status", "createdAt"],
    description: "Messages from the contact form. Reply by email, then mark them as replied.",
    listSearchableFields: ["name", "email", "company", "message"],
  },
  access: {
    read: loggedIn,
    create: () => false,
    update: loggedIn,
    delete: admins,
  },
  defaultSort: "-createdAt",
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { readOnly: true } },
        { name: "email", type: "email", required: true, admin: { readOnly: true } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "type", type: "select", required: true, options: ENQUIRY_TYPES.map((t) => ({ label: t, value: t })), admin: { readOnly: true } },
        { name: "company", type: "text", admin: { readOnly: true } },
      ],
    },
    { name: "message", type: "textarea", required: true, admin: { readOnly: true, rows: 8 } },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "Replied", value: "replied" },
        { label: "Archived", value: "archived" },
      ],
      admin: { position: "sidebar" },
    },
    { name: "notes", type: "textarea", admin: { position: "sidebar", description: "Private notes for the team." } },
    {
      name: "reply",
      type: "ui",
      admin: { position: "sidebar", components: { Field: "/payload/components/ReplyButton#ReplyButton" } },
    },
  ],
};
