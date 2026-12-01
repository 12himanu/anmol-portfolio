import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/**
 * Every content change re-renders the static pages (ISR): the site stays as fast as a static site,
 * and edits from the dashboard go live within seconds. Skipped outside a Next.js request (e.g. seeding).
 */
async function purge(reason: string, context: Record<string, unknown>) {
  if (context?.disableRevalidate) return;
  try {
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/", "layout");
  } catch {
    // not running inside Next.js (scripts) — nothing to purge
    void reason;
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, collection, req }) => {
  await purge(collection.slug, req.context);
  return doc;
};

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, collection, req }) => {
  await purge(collection.slug, req.context);
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, global, req }) => {
  await purge(global.slug, req.context);
  return doc;
};

export const revalidateHooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] };
