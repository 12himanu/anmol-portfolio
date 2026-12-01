"use client";

import { useFormFields } from "@payloadcms/ui";

/** "Reply by email" button in the enquiry sidebar: opens the mail app with the subject and quote filled in */
export function ReplyButton() {
  const email = useFormFields(([fields]) => fields.email?.value as string | undefined);
  const name = useFormFields(([fields]) => fields.name?.value as string | undefined);
  const type = useFormFields(([fields]) => fields.type?.value as string | undefined);
  const message = useFormFields(([fields]) => fields.message?.value as string | undefined);
  if (!email) return null;

  const subject = encodeURIComponent(`Re: ${type ?? "Your enquiry"}`);
  const quoted = (message ?? "")
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
  const body = encodeURIComponent(`Hi ${name?.split(" ")[0] ?? ""},\n\n\n\n${quoted}`);

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <a href={`mailto:${email}?subject=${subject}&body=${body}`} className="btn btn--style-primary btn--size-medium" style={{ margin: 0, width: "100%" }}>
        Reply by email
      </a>
    </div>
  );
}
