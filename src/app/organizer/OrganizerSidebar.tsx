"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOrganizationProfile } from "@/lib/organizationProfile";
import styles from "./OrganizerStudio.module.css";

const links = [
  { href: "/organizer", label: "Overview" },
  { href: "/organizer/events", label: "My events" },
  { href: "/organizer/organization", label: "Organization" },
];

export default function OrganizerSidebar() {
  const pathname = usePathname();
  const { profile, signedIn } = useOrganizationProfile();
  const initials = profile.name.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.organization}>
        <span className={styles.organizationMark} aria-hidden="true">{initials}</span>
        <p>{profile.name} <small>{signedIn ? "Organizer account" : "Organizer preview"}</small></p>
      </div>
      <nav className={styles.navigation} aria-label="Organizer Studio">
        {links.map(({ href, label }, index) => {
          const isPage = pathname === href;
          const isEventsSection = href === "/organizer/events" && pathname.startsWith(`${href}/`);

          return (
            <Link key={href} href={href} aria-current={isPage ? "page" : isEventsSection ? "location" : undefined}>
              <span aria-hidden="true">0{index + 1}</span> {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
