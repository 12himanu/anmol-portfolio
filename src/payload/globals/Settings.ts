import type { GlobalConfig } from "payload";
import { admins, anyone } from "../access";
import { revalidateGlobal } from "../hooks/revalidate";

/** Site-wide settings: identity, default SEO, navigation and site behaviour */
export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Site settings",
  admin: { group: "Settings" },
  access: { read: anyone, update: admins },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          fields: [
            {
              type: "row",
              fields: [
                { name: "siteName", type: "text", required: true, defaultValue: "Anmol KC" },
                { name: "siteUrl", type: "text", admin: { description: "Public address, e.g. https://anmolkc.com (used for canonical links and the sitemap)." } },
              ],
            },
            { name: "footerNote", type: "text", admin: { description: "Small line in the footer, e.g. © notice or credits." } },
          ],
        },
        {
          label: "SEO defaults",
          description: "Used on every page unless the page has its own SEO settings.",
          fields: [
            { name: "metaTitle", label: "Default title", type: "text", required: true, defaultValue: "Anmol KC | Actor" },
            {
              name: "titleTemplate",
              type: "text",
              defaultValue: "%s | Anmol KC",
              admin: { description: "%s is replaced by the page title, e.g. “Work | Anmol KC”." },
            },
            { name: "metaDescription", label: "Default description", type: "textarea", required: true },
            { name: "keywords", type: "text", hasMany: true },
            { name: "ogImage", label: "Default share image", type: "upload", relationTo: "media", admin: { description: "1200×630. Leave empty to use the generated title card." } },
            {
              type: "row",
              fields: [
                { name: "twitterHandle", type: "text", admin: { description: "e.g. @anmolkc" } },
                { name: "googleVerification", type: "text", admin: { description: "Google Search Console verification code" } },
              ],
            },
            { name: "noIndex", label: "Hide the whole site from search engines", type: "checkbox", admin: { description: "Use while the site is in preview." } },
          ],
        },
        {
          label: "Navigation",
          fields: [
            {
              name: "nav",
              label: "Menu",
              type: "array",
              admin: { description: "Drag to reorder." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true },
                    { name: "href", label: "Link", type: "text", required: true, admin: { description: "e.g. /work" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Experience",
          description: "Switch the cinematic effects on or off.",
          fields: [
            { name: "preloader", label: "Intro preloader (once per visit)", type: "checkbox", defaultValue: true },
            { name: "smoothScroll", label: "Smooth scrolling", type: "checkbox", defaultValue: true },
            { name: "customCursor", label: "Custom cursor (desktop)", type: "checkbox", defaultValue: true },
            { name: "grain", label: "Film grain overlay", type: "checkbox", defaultValue: true },
            { name: "heroVideo", label: "Play the hero video loop", type: "checkbox", defaultValue: true },
          ],
        },
        {
          label: "Contact form",
          fields: [
            {
              name: "web3formsKey",
              type: "text",
              admin: { description: "Free public access key from web3forms.com. Without it the form opens the visitor’s email app." },
            },
          ],
        },
      ],
    },
  ],
};
