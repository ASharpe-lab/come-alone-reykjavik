"use client";

import { useRouter } from "next/navigation";
import { setDemoSession, type AccountRole } from "../VisitorLogin/demoSession";
import styles from "./AccountIdentity.module.css";

export default function AccountLogout({ accountRole }: { accountRole: AccountRole }) {
  const router = useRouter();

  function logOut() {
    setDemoSession(accountRole, null);
    router.push("/");
  }

  return <button className={styles.accountMenuItem} type="button" onClick={logOut}>Log out</button>;
}
