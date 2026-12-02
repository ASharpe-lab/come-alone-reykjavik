"use client";

import AccountSettings from "@/components/organisms/AccountIdentity/AccountSettings";
import VisitorLogin from "@/components/organisms/VisitorLogin/VisitorLogin";
import { useOrganizerIdentity } from "@/lib/organizationProfile";
import styles from "./OrganizerStudio.module.css";

export default function OrganizerIdentity() {
  const { identity, signedIn } = useOrganizerIdentity();
  return (
    <div className={styles.user}>
      {signedIn ? (
        <AccountSettings accountRole="organizer" profile={identity} />
      ) : (
        <VisitorLogin organizerTrigger={{ className: styles.signIn, label: "Log in" }} />
      )}
    </div>
  );
}
