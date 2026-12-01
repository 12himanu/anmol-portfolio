"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";

const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const enquiryTypes = ["Casting / Film", "Brand partnership", "Press & media", "Event appearance", "Other"];

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Contact form. With NEXT_PUBLIC_WEB3FORMS_KEY set it posts to Web3Forms (no backend needed).
 * Without a key it opens the visitor's email app with the message pre-filled.
 * Phase 2: point this at an API route that stores enquiries in the dashboard.
 */
export default function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [type, setType] = useState(enquiryTypes[0]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot

    if (!ACCESS_KEY) {
      const subject = encodeURIComponent(`[${type}] Enquiry from ${data.get("name")}`);
      const body = encodeURIComponent(
        `${data.get("message")}\n\n— ${data.get("name")}\n${data.get("email")}${data.get("company") ? `\n${data.get("company")}` : ""}`,
      );
      window.location.href = `mailto:${fallbackEmail}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus("sending");
    try {
      data.append("access_key", ACCESS_KEY);
      data.append("subject", `[${type}] New enquiry from the website`);
      data.append("enquiry_type", type);
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const json = await res.json();
      if (json.success) {
        setStatus("sent");
        form.reset();
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const field =
    "peer w-full border-0 border-b border-line bg-transparent px-0 pb-3 pt-6 text-lg text-paper placeholder-transparent transition-colors focus:border-accent focus:outline-none focus:ring-0";
  const label =
    "pointer-events-none absolute left-0 top-6 text-lg text-muted transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:tracking-[0.2em] peer-focus:uppercase peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:tracking-[0.2em] peer-[:not(:placeholder-shown)]:uppercase";

  return (
    <form onSubmit={onSubmit} className="space-y-10" noValidate={false}>
      <fieldset>
        <legend className="eyebrow text-[0.65rem] text-muted">I&rsquo;m reaching out about</legend>
        <div className="mt-5 flex flex-wrap gap-2">
          {enquiryTypes.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={`rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
                type === t ? "border-paper bg-paper text-ink" : "border-line text-paper/70 hover:border-paper/50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-10 sm:grid-cols-2">
        <div className="relative">
          <input id="name" name="name" required autoComplete="name" placeholder="Name" className={field} />
          <label htmlFor="name" className={label}>
            Your name *
          </label>
        </div>
        <div className="relative">
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
          <label htmlFor="email" className={label}>
            Email *
          </label>
        </div>
      </div>
      <div className="relative">
        <input id="company" name="company" autoComplete="organization" placeholder="Company" className={field} />
        <label htmlFor="company" className={label}>
          Company / production
        </label>
      </div>
      <div className="relative">
        <textarea id="message" name="message" required rows={5} placeholder="Message" className={`${field} resize-none`} />
        <label htmlFor="message" className={label}>
          Tell us about the project *
        </label>
      </div>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-paper px-8 text-[0.78rem] font-medium uppercase tracking-[0.2em] text-ink disabled:opacity-60"
        >
          <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-accent transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-y-100" />
          <span className="relative">{status === "sending" ? "Sending…" : "Send enquiry"}</span>
        </button>
        <AnimatePresence mode="wait">
          {status === "sent" && (
            <motion.p key="ok" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-accent">
              Thank you. The team will be in touch soon.
            </motion.p>
          )}
          {status === "error" && (
            <motion.p key="err" role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-red-300">
              Something went wrong. Please email{" "}
              <a className="underline" href={`mailto:${fallbackEmail}`}>
                {fallbackEmail}
              </a>
              .
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
