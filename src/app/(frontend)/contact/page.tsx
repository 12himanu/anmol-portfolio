import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import ContactForm from "@/components/sections/ContactForm";
import { getProfile, getSettings } from "@/lib/data";

const defaults: PageDefaults = {
  eyebrow: "Contact",
  heading: "Let’s *talk*",
  intro: "For casting, collaborations, brand partnerships and press, reach the right team below or send a note.",
  title: "Contact",
  description: "Booking, brand partnership and press contacts.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("contact", defaults);

export default async function ContactPage() {
  const header = await pageHeader("contact", defaults);
  const [profile, settings] = await Promise.all([getProfile(), getSettings()]);

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={header.intro}
      />

      <section className="container-x grid gap-20 pb-24 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <Reveal stagger={0.1} className="space-y-10 lg:col-span-4">
          {profile.contacts.map((c) => (
            <div key={c.label} className="border-t border-line pt-6">
              <p className="eyebrow text-[0.65rem] text-muted">{c.label}</p>
              <p className="mt-3 font-display text-2xl">{c.name}</p>
              <a href={`mailto:${c.email}`} className="mt-2 block text-paper/80 transition-colors hover:text-accent">
                {c.email}
              </a>
              {c.phone && (
                <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="mt-1 block text-paper/60 transition-colors hover:text-accent">
                  {c.phone}
                </a>
              )}
            </div>
          ))}
          <div className="border-t border-line pt-6">
            <p className="eyebrow text-[0.65rem] text-muted">Social</p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {profile.socials.map((s) => (
                <li key={s.platform}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-paper/80 transition-colors hover:text-accent">
                    {s.platform} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-line pt-6">
            <p className="eyebrow text-[0.65rem] text-muted">Based in</p>
            <p className="mt-3">{profile.location}</p>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.15}>
          <ContactForm fallbackEmail={profile.contacts[0]?.email ?? ""} accessKey={settings.web3formsKey} />
        </Reveal>
      </section>
    </>
  );
}
