import type { GlobalConfig } from "payload";
import { anyone, loggedIn } from "../access";
import { videoGroup } from "../fields";
import { revalidateGlobal } from "../hooks/revalidate";

const imageOnly = { mimeType: { contains: "image" } };

/** Everything about the actor: name, bio, images, showreel, stats, timeline, contacts */
export const Profile: GlobalConfig = {
  slug: "profile",
  label: "Profile",
  admin: { group: "Content" },
  access: { read: anyone, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  versions: { max: 20 },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Identity",
          fields: [
            {
              type: "row",
              fields: [
                { name: "name", type: "text", required: true },
                { name: "firstName", type: "text", required: true },
                { name: "lastName", type: "text", required: true },
              ],
            },
            { name: "tagline", type: "text", required: true },
            {
              type: "row",
              fields: [
                { name: "roles", type: "text", hasMany: true, admin: { description: "e.g. Actor, Performer" } },
                { name: "location", type: "text" },
              ],
            },
            { name: "quote", type: "group", fields: [{ name: "text", type: "textarea" }, { name: "author", type: "text" }] },
          ],
        },
        {
          label: "Biography",
          fields: [
            { name: "shortBio", type: "textarea", required: true, admin: { description: "Used on the home page and as the default description." } },
            { name: "bio", type: "array", labels: { singular: "Paragraph", plural: "Biography" }, fields: [{ name: "text", type: "textarea", required: true }] },
            {
              name: "stats",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true },
                    { name: "value", type: "number", required: true },
                    { name: "suffix", type: "text", admin: { description: "e.g. +" } },
                  ],
                },
              ],
            },
            {
              name: "timeline",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "year", type: "text", required: true },
                    { name: "title", type: "text", required: true },
                  ],
                },
                { name: "text", type: "textarea", required: true },
              ],
            },
            {
              name: "skills",
              type: "array",
              fields: [
                { name: "group", type: "text", required: true },
                { name: "items", type: "text", hasMany: true },
              ],
            },
          ],
        },
        {
          label: "Images & video",
          fields: [
            {
              type: "row",
              fields: [
                { name: "heroImage", type: "upload", relationTo: "media", required: true, filterOptions: imageOnly, admin: { description: "16:9, also the hero video poster" } },
                { name: "portrait", type: "upload", relationTo: "media", required: true, filterOptions: imageOnly },
                { name: "aboutImage", type: "upload", relationTo: "media", required: true, filterOptions: imageOnly },
              ],
            },
            videoGroup("heroVideo", "Hero background loop", { mobile: true }),
            {
              name: "showreel",
              type: "group",
              fields: [
                { name: "poster", type: "upload", relationTo: "media", required: true, filterOptions: imageOnly },
                {
                  type: "row",
                  fields: [
                    { name: "video", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } } },
                    { name: "preview", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } } },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "youtubeId", label: "YouTube ID", type: "text" },
                    { name: "duration", type: "text" },
                  ],
                },
              ],
            },
            { name: "pressKit", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "pdf" } }, admin: { description: "EPK / press kit PDF" } },
          ],
        },
        {
          label: "Contacts & social",
          fields: [
            {
              name: "contacts",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, admin: { description: "e.g. Management" } },
                    { name: "name", type: "text", required: true },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "email", type: "email", required: true },
                    { name: "phone", type: "text" },
                  ],
                },
              ],
            },
            {
              name: "socials",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "platform", type: "text", required: true },
                    { name: "handle", type: "text" },
                    { name: "url", type: "text", required: true },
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
