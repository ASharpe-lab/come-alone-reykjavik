import Image from "next/image";
import { Space_Grotesk } from "next/font/google";
import Link from "next/link";

import HeaderAccount from "./HeaderAccount";
import LoginModal from "@/components/organisms/LoginModal/LoginModal";
import styles from "./Header.module.css";

const headerFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-header",
});

export type HeaderLink = {
  label: string;
  href: string;
};

type HeaderProps = {
  links: HeaderLink[];
  loginHref?: string;
  listEventHref?: string;
};

export default function Header({ links, loginHref, listEventHref }: HeaderProps) {
  return (
    <header className={`${styles.header} ${headerFont.variable}`}>
      <Link className={styles.brand} href="/" aria-label="KOMA home">
        <span className={styles.mark}>
          <Image src="/koma-mark.svg" alt="" width={53} height={50} loading="eager" />
        </span>
        <span>KOMA</span>
      </Link>

      <nav className={styles.navigation} aria-label="Main navigation">
        {links.map((link) => (
          <Link className={styles.navigationLink} href={link.href} key={link.label}>
            {link.label}
          </Link>
        ))}
        <HeaderAccount loginHref={loginHref} listEventHref={listEventHref} />
        <LoginModal />
        {listEventHref && (
          <Link className={styles.actionLink} href={listEventHref}>
            List an event <span aria-hidden="true">→</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
