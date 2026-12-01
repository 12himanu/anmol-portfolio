import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { Projects } from "./payload/collections/Projects";
import { Videos } from "./payload/collections/Videos";
import { Gallery } from "./payload/collections/Gallery";
import { Brands } from "./payload/collections/Brands";
import { Awards } from "./payload/collections/Awards";
import { Press } from "./payload/collections/Press";
import { Pages } from "./payload/collections/Pages";
import { Enquiries } from "./payload/collections/Enquiries";
import { Profile } from "./payload/globals/Profile";
import { Settings } from "./payload/globals/Settings";
import { migrations } from "./migrations";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || "",
  secret: process.env.PAYLOAD_SECRET || "",
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · Dashboard", icons: [{ url: "/icon.svg", type: "image/svg+xml" }] },
    components: {
      beforeDashboard: ["/payload/components/DashboardWelcome#DashboardWelcome"],
    },
  },
  collections: [Enquiries, Projects, Videos, Gallery, Brands, Awards, Press, Media, Pages, Users],
  globals: [Profile, Settings],
  editor: lexicalEditor(),
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  // SQLite file locally; any libSQL / Turso URL in production (DATABASE_URI + DATABASE_AUTH_TOKEN).
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || "file:./payload.db",
      authToken: process.env.DATABASE_AUTH_TOKEN,
    },
    push: false,
    prodMigrations: migrations,
  }),
  sharp,
  upload: { limits: { fileSize: 200 * 1024 * 1024 } }, // 200 MB (videos)
  plugins: [
    seoPlugin({
      collections: ["projects", "pages"],
      uploadsCollection: "media",
      tabbedUI: true,
      generateTitle: ({ doc }) => (doc?.title ? `${doc.title}` : (doc?.label ?? "")),
      generateDescription: ({ doc }) => doc?.logline ?? doc?.header?.intro ?? "",
      generateURL: ({ doc, collectionSlug }) => (collectionSlug === "projects" ? `${siteUrl}/work/${doc?.slug ?? ""}` : siteUrl),
    }),
    // Store uploads on Vercel Blob when deployed (set BLOB_READ_WRITE_TOKEN); local disk otherwise.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Same database schema with or without the token (otherwise local and production migrations differ)
      alwaysInsertFields: true,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || "",
      clientUploads: true,
    }),
  ],
});
