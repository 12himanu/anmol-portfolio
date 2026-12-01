import type { CollectionConfig } from "payload";
import { admins, adminsField, adminsOrSelf, loggedIn } from "../access";

export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email", defaultColumns: ["name", "email", "role"], group: "Settings" },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000, // locked for 10 minutes after 5 failed attempts
  },
  access: {
    read: loggedIn,
    create: admins, // the very first user is created from the /admin welcome screen
    update: adminsOrSelf,
    delete: admins,
  },
  fields: [
    { name: "name", type: "text" },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Admin (everything, incl. users and settings)", value: "admin" },
        { label: "Editor (content only)", value: "editor" },
      ],
      access: { update: adminsField },
      saveToJWT: true,
    },
  ],
};
