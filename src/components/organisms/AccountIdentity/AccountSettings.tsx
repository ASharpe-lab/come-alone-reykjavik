"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Dropdown from "@/components/Dropdown/Dropdown";
import Popup from "@/components/Popup/Popup";
import formStyles from "@/components/Popup/FormPopup.module.css";
import { DemoCredentialsError, normalizeEmail, updateDemoCredentials, useDemoCredentials } from "../VisitorLogin/demoCredentials";
import type { AccountRole, DemoProfile } from "../VisitorLogin/demoSession";
import AccountIdentity from "./AccountIdentity";
import AccountLogout from "./AccountLogout";
import styles from "./AccountIdentity.module.css";

export default function AccountSettings({ accountRole, profile, saveProfile }: {
  accountRole: AccountRole;
  profile: DemoProfile;
  saveProfile?: (profile: DemoProfile) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const saving = useRef(false);
  const id = useId();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isVisitor = accountRole === "visitor";
  const { session, email: signInEmail, hasPassword } = useDemoCredentials(accountRole);
  const signedIn = Boolean(session);

  function openSettings() {
    form.current?.reset();
    setError("");
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;

    const values = new FormData(event.currentTarget);
    const username = String(values.get("username") ?? profile.username).trim();
    const email = String(values.get("email") ?? "").trim();
    const currentPassword = String(values.get("currentPassword") ?? "");
    const newPassword = String(values.get("newPassword") ?? "");
    const confirmPassword = String(values.get("confirmPassword") ?? "");

    if (!username) {
      setError("Enter a display name.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new passwords don’t match.");
      return;
    }

    saving.current = true;
    setIsSaving(true);
    setError("");
    let savedCredentials = false;
    try {
      if (signedIn && (normalizeEmail(email) !== normalizeEmail(signInEmail) || newPassword)) {
        await updateDemoCredentials(accountRole, email, currentPassword, newPassword);
        savedCredentials = true;
      }

      if (username !== profile.username || (!signedIn && email !== profile.email)) {
        saveProfile?.({ username, email: signedIn ? profile.email : email });
      }
      dialog.current?.close();
    } catch (error) {
      if (error instanceof DemoCredentialsError) setError(error.message);
      else setError(savedCredentials
        ? "Your sign-in details were saved. The display name couldn’t be saved."
        : "Your changes could not be saved in this browser.");
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  return (
    <>
      <Dropdown
        label={`Account options for ${profile.username}`}
        triggerClassName={styles.accountTrigger}
        triggerContent={(
          <>
            <AccountIdentity profile={profile} compact />
            <span className={styles.accountChevron} aria-hidden="true" />
          </>
        )}
        menuWidth={168}
        disabled={isSaving}
      >
        <button
          className={styles.accountMenuItem}
          type="button"
          aria-haspopup="dialog"
          aria-controls={id}
          onClick={openSettings}
        >
          Account settings
        </button>
        {signedIn && <AccountLogout accountRole={accountRole} />}
      </Dropdown>
      <Popup
        ref={dialog}
        id={id}
        className={styles.settingsDialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-hint`}
        closeLabel="Close account settings"
      >
        <div className={`${formStyles.content} ${styles.settingsContent}`}>
          <h2 className={formStyles.heading} id={`${id}-title`}>Account settings</h2>
          <p className={formStyles.hint} id={`${id}-hint`}>
            {signedIn && hasPassword && "Enter your current password to change your sign-in details."}
            {signedIn && !hasPassword && "Set a password to save sign-in details for this demo account."}
            {!signedIn && "Profile changes are saved in this demo tab."}
          </p>
          <form ref={form} className={formStyles.form} method="dialog" onSubmit={submit} onInput={() => setError("")}>
            <div className={formStyles.fields}>
              {isVisitor && (
                <label className={formStyles.field}>
                  Display name
                  <input name="username" autoComplete="name" defaultValue={profile.username} maxLength={100} required />
                </label>
              )}
              <label className={formStyles.field}>
                {signedIn ? "Sign-in email" : "Contact email"}
                <input name="email" type="email" autoComplete="email" defaultValue={signedIn ? signInEmail : profile.email} maxLength={254} required />
              </label>
              {signedIn && (
                <>
                  {hasPassword && (
                    <label className={formStyles.field}>
                      Current password
                      <input name="currentPassword" type="password" autoComplete="current-password" />
                    </label>
                  )}
                  <label className={formStyles.field}>
                    New password
                    <input name="newPassword" type="password" autoComplete="new-password" />
                  </label>
                  <label className={formStyles.field}>
                    Confirm new password
                    <input name="confirmPassword" type="password" autoComplete="new-password" />
                  </label>
                </>
              )}
            </div>
            <p className={formStyles.error} role="alert">{error}</p>
            <div className={styles.settingsActions}>
              <button className={styles.settingsCancel} type="button" disabled={isSaving} onClick={() => dialog.current?.close()}>Cancel</button>
              <button className={formStyles.submit} type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save changes"}</button>
            </div>
          </form>
        </div>
      </Popup>
    </>
  );
}
