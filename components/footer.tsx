import type { CSSProperties } from "react";
import type { Locale } from "@/lib/post";

const icons = {
  email: (
    <path d="M4 6h16v12H4zM4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  ),
  whatsapp: (
    <path
      d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Zm-3 5c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.3.5-2.1.3-2.4-.6-4.4-2.6-5-5-.2-.8 0-1.6.4-2.1Z"
      fill="currentColor"
    />
  ),
  linkedin: (
    <path
      d="M5 9h3v10H5zM6.5 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10 9h2.9v1.4c.4-.8 1.4-1.6 3-1.6 3.1 0 3.6 2 3.6 4.7V19h-3v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V19h-3z"
      fill="currentColor"
    />
  ),
  github: (
    <path
      d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.44v-1.55c-2.5.55-3.03-1.2-3.03-1.2-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.1.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.45 0-.98.35-1.79.93-2.42-.1-.23-.4-1.15.08-2.39 0 0 .76-.24 2.48.93a8.6 8.6 0 0 1 4.5 0c1.72-1.17 2.48-.93 2.48-.93.49 1.24.18 2.16.09 2.39.58.63.93 1.44.93 2.42 0 3.46-2.1 4.22-4.11 4.44.32.28.61.83.61 1.67v2.48c0 .24.16.52.62.43A9 9 0 0 0 12 3Z"
      fill="currentColor"
    />
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.1" cy="6.9" r="1.1" fill="currentColor" />
    </>
  ),
};

export function Footer({ locale, home }: { locale: Locale; home: string }) {
  const en = locale === "en";
  const whatsappMessage = en
    ? "Hi José Lucas, I saw your blog and would like to talk."
    : "Oi José Lucas, vi seu blog e quero conversar.";

  const channels = [
    {
      label: en ? "Email" : "E-mail",
      href: "mailto:joselucas.dev@gmail.com",
      color: "#ea4335",
      icon: icons.email,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/5586999327254?text=${encodeURIComponent(whatsappMessage)}`,
      color: "#25d366",
      icon: icons.whatsapp,
    },
    {
      label: "LinkedIn",
      href: "https://linkedin.com/in/joselucasdev",
      color: "#0a8ad6",
      icon: icons.linkedin,
    },
    {
      label: "GitHub",
      href: "https://github.com/JoseLucasdevv",
      color: "var(--ink)",
      icon: icons.github,
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/joselucasvo_/",
      color: "#e1306c",
      icon: icons.instagram,
    },
  ];

  return (
    <footer className="site-footer">
      <nav aria-label={en ? "Social media and contact" : "Redes sociais e contato"}>
        <ul className="footer-social-links">
          {channels.map(({ label, href, color, icon }) => {
            const external = href.startsWith("https://");

            return (
              <li key={label}>
                <a
                  className="footer-social-link"
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  style={{ "--social-color": color } as CSSProperties}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {icon}
                  </svg>
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="footer-meta">
        <a className="brand" href={home}>
          joselucasvo_
        </a>
        <span>José Lucas Oliveira</span>
        <a href={en ? "/en/rss" : "/rss"}>RSS</a>
      </div>
    </footer>
  );
}
