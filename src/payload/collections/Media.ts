import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CollectionConfig } from "payload";
import { anyone, loggedIn } from "../access";
import { revalidateHooks } from "../hooks/revalidate";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Library", defaultColumns: ["filename", "alt", "mimeType", "filesize"] },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: revalidateHooks,
  upload: {
    // Local disk in development. In production set BLOB_READ_WRITE_TOKEN to store files on Vercel Blob instead.
    staticDir: path.resolve(dirname, "../../../media"),
    mimeTypes: ["image/*", "video/mp4", "video/webm", "application/pdf"],
    focalPoint: true,
  },
  fields: [
    { name: "alt", type: "text", admin: { description: "Describe the image for screen readers and Google (images only)." } },
    { name: "credit", type: "text", admin: { description: "Photographer or source, if required." } },
  ],
};
