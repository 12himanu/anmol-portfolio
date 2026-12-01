import type { ServerProps } from "payload";

/** Quick links shown at the top of the dashboard home */
const links = [
  { href: "/admin/collections/enquiries?where[status][equals]=new", title: "Inbox", text: "Messages from the contact form" },
  { href: "/admin/globals/profile", title: "Profile", text: "Name, bio, hero video, showreel, contacts" },
  { href: "/admin/collections/projects/create", title: "Add a project", text: "Film, series, ad or music video" },
  { href: "/admin/collections/videos", title: "Videos", text: "Showreel, campaigns, behind the scenes" },
  { href: "/admin/collections/gallery", title: "Gallery", text: "Headshots, stills, events" },
  { href: "/admin/collections/pages", title: "Page settings", text: "Headers, SEO, home page sections" },
  { href: "/admin/globals/settings", title: "Site settings", text: "Default SEO, menu, effects" },
];

export async function DashboardWelcome({ payload }: ServerProps) {
  const { totalDocs: unread } = await payload.count({ collection: "enquiries", where: { status: { equals: "new" } } });
  return (
    <div style={{ marginBottom: "2.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        <div>
          <p style={{ textTransform: "uppercase", letterSpacing: "0.2em", fontSize: 11, opacity: 0.6, margin: 0 }}>Portfolio dashboard</p>
          <h2 style={{ margin: "0.4rem 0 0" }}>What would you like to update?</h2>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }}>
          View website ↗
        </a>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "0.75rem" }}>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            style={{
              display: "block",
              padding: "1.1rem 1.2rem",
              border: "1px solid var(--theme-elevation-150)",
              borderRadius: 6,
              textDecoration: "none",
              color: "inherit",
              background: "var(--theme-elevation-50)",
            }}
          >
            <strong style={{ display: "block", marginBottom: 4 }}>
              {l.title}
              {l.title === "Inbox" && unread > 0 ? ` (${unread} new)` : ""} →
            </strong>
            <span style={{ fontSize: 13, opacity: 0.7 }}>{l.text}</span>
          </a>
        ))}
      </div>
      <p style={{ fontSize: 12, opacity: 0.6, marginTop: "1rem" }}>Changes go live on the website within a few seconds of saving.</p>
    </div>
  );
}
