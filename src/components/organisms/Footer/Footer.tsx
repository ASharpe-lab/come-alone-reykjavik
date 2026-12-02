import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import AccountHomeLink from "@/components/organisms/AccountIdentity/AccountHomeLink";
import VisitorLogin from "@/components/organisms/VisitorLogin/VisitorLogin";
import type { AccountRole } from "@/components/organisms/VisitorLogin/demoSession";
import styles from "./Footer.module.css";

export type FooterLink = {
  label: string;
  href: string;
};

type FooterProps = {
  links: FooterLink[];
  tagline?: string;
  copyright?: string;
  showOrganizerLink?: boolean;
  accountRole?: AccountRole;
  children?: ReactNode;
};

export default function Footer({
  links,
  tagline = "Come as you are. Leave knowing the city a little better.",
  copyright = "Made for Reykjavík · 2025",
  showOrganizerLink = true,
  accountRole,
  children,
}: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <AccountHomeLink accountRole={accountRole} className={styles.brand}>
          <Image src="/koma-mark.svg" alt="" width={53} height={50} />
          <span>KOMA</span>
        </AccountHomeLink>

        <p className={styles.tagline}>{tagline}</p>

        <nav className={styles.navigation} aria-label="Footer navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.label}>
              {link.label}
            </Link>
          ))}
          {showOrganizerLink && <VisitorLogin organizerTrigger={{ className: styles.organizerLink, label: "For organizers" }} />}
          {children}
        </nav>
      </div>

      <p className={styles.copyright}>{copyright}</p>
    </footer>
  );
}
