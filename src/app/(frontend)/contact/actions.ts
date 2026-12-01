"use server";

import { headers } from "next/headers";
import { getPayload } from "payload";
import config from "@payload-config";
import { ENQUIRY_TYPES } from "@/payload/sections";

export type EnquiryResult = { ok: true } | { ok: false; error: "invalid" | "rate-limited" | "server" };

const LIMIT = { max: 5, windowMs: 10 * 60 * 1000 }; // 5 messages per 10 minutes per visitor
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < LIMIT.windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > LIMIT.max;
}

const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Stores a contact-form message in the dashboard (Inbox → Enquiries) */
export async function submitEnquiry(data: FormData): Promise<EnquiryResult> {
  // Honeypot: bots fill every field. Pretend it worked.
  if (data.get("botcheck")) return { ok: true };

  const enquiry = {
    type: clean(data.get("type"), 40),
    name: clean(data.get("name"), 120),
    email: clean(data.get("email"), 200),
    company: clean(data.get("company"), 200),
    message: clean(data.get("message"), 5000),
  };
  const type = ENQUIRY_TYPES.find((t) => t === enquiry.type) ?? "Other";
  if (!enquiry.name || !enquiry.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) return { ok: false, error: "invalid" };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return { ok: false, error: "rate-limited" };

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "enquiries",
      data: { ...enquiry, type, company: enquiry.company || undefined, status: "new" },
      overrideAccess: true,
    });
    return { ok: true };
  } catch (err) {
    console.error("[enquiry] could not save", err);
    return { ok: false, error: "server" };
  }
}
