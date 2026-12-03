"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import AccountIdentity from "@/components/organisms/AccountIdentity/AccountIdentity";
import VisitorLogin from "@/components/organisms/VisitorLogin/VisitorLogin";
import { getActiveDemoRole, subscribeToDemoSession } from "@/components/organisms/VisitorLogin/demoSession";
import { useOrganizerIdentity } from "@/lib/organizationProfile";
import { useVisitorProfile } from "@/lib/useVisitorProfile";
import styles from "./Header.module.css";

export default function HeaderAccount({ loginHref, listEventHref }: { loginHref?: string; listEventHref?: string }) {
  const role = useSyncExternalStore(subscribeToDemoSession, getActiveDemoRole, () => null);
  const { identity: organizerProfile } = useOrganizerIdentity();
  const { profile: visitorProfile } = useVisitorProfile();

  if (role) {
    const isOrganizer = role === "organizer";
    const profile = isOrganizer ? organizerProfile : visitorProfile;
    return (
      <Link
        className={styles.accountLink}
        href={isOrganizer ? "/organizer" : "/account"}
        aria-label={`${isOrganizer ? "Organizer Studio" : "My account"}, ${profile.username}`}
      >
        <AccountIdentity profile={profile} />
      </Link>
    );
  }

  const listEventLabel = (
    <>
      List an event
      <Image src="/header-list-event-arrow.svg" alt="" width={17} height={17} />
    </>
  );

  return (
    <>
      {loginHref && <Link className={styles.navigationLink} href={loginHref}>Log in</Link>}
      {(!loginHref || !listEventHref) && (
        <VisitorLogin
          triggerClassName={loginHref ? undefined : styles.navigationLink}
          organizerTrigger={listEventHref ? undefined : { className: styles.actionLink, label: listEventLabel }}
        />
      )}
      {listEventHref && <Link className={styles.actionLink} href={listEventHref}>{listEventLabel}</Link>}
    </>
  );
}
