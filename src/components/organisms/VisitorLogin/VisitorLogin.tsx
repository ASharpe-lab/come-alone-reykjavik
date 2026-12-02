"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bebas_Neue, Permanent_Marker, Space_Grotesk } from "next/font/google";
import Popup from "@/components/Popup/Popup";
import styles from "@/components/Popup/FormPopup.module.css";
import { addEventToGoing, keepGuestEventPreferences } from "@/lib/visitorEventPreferences";
import { authenticateDemoAccount, demoLoginEmail, demoLoginPassword, DemoCredentialsError, registerDemoAccount, usePresetDemoCredentials } from "./demoCredentials";
import { setDemoSession, type AccountRole } from "./demoSession";
import type { GoingLoginEvent } from "./GoingLoginProvider";

const headingFont = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-popup-heading",
});

const markerFont = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-popup-marker",
});

const textFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-popup-text",
});

type VisitorLoginProps = {
  triggerClassName?: string;
  organizerTrigger?: { className: string; label: ReactNode };
  goingEvent?: GoingLoginEvent;
  onDismiss?: () => void;
};

export default function VisitorLogin({ triggerClassName, organizerTrigger, goingEvent, onDismiss }: VisitorLoginProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const [role, setRole] = useState<AccountRole>("visitor");
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [goingError, setGoingError] = useState("");
  const presetLogin = usePresetDemoCredentials(role);
  const dialogId = useId();
  const headingId = `${dialogId}-heading`;
  const hintId = `${dialogId}-hint`;
  const goingHintId = `${dialogId}-going-hint`;
  const isOrganizer = role === "organizer";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (goingEvent && dialog && !dialog.open) dialog.showModal();
    if (dialog?.open) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [goingEvent, role, isSigningUp]);

  function openLogin(event: MouseEvent<HTMLButtonElement>, nextRole: AccountRole) {
    event.currentTarget.focus({ preventScroll: true });
    setRole(nextRole);
    setLoginError("");
    setIsSigningUp(false);
    const dialog = dialogRef.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.focus({ preventScroll: true });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const dialog = dialogRef.current;
    const details = new FormData(event.currentTarget);
    const email = String(details.get("email") ?? "").trim();
    const password = String(details.get("password") ?? "");
    const username = String(details.get("username") ?? "").trim();
    const newProfile = { username: username || email.split("@")[0], email };
    submitting.current = true;
    setIsSubmitting(true);
    setLoginError("");

    try {
      if (isSigningUp) await registerDemoAccount(role, newProfile, password);
      const session = isSigningUp ? { profile: newProfile } : await authenticateDemoAccount(role, email, password);
      if (!dialog?.open) return;
      if (!session) {
        setLoginError("The email or password is incorrect.");
        return;
      }

      if (goingEvent) {
        try {
          addEventToGoing(goingEvent.id, session.profile?.email);
        } catch {
          if (isSigningUp) {
            setIsSigningUp(false);
            setGoingError("Your account was created. Log in to try adding this event again.");
          } else {
            setGoingError("Unable to add this event to Going in this browser.");
          }
          return;
        }
      }

      if (isSigningUp && !isOrganizer) keepGuestEventPreferences(newProfile.email);
      dialog.close();
      setDemoSession(role, session);
      router.push(isOrganizer ? "/organizer/events" : "/account");
    } catch (error) {
      if (dialog?.open) {
        setLoginError(error instanceof DemoCredentialsError ? error.message : "This browser couldn’t complete sign-in. Please try again.");
      }
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  const loginTitle = isOrganizer ? "Organizer login" : "Log in to KOMA";
  const signUpLink = isOrganizer ? "Create an account" : "Sign up";
  const signUpPrompt = isOrganizer ? "New organizer?" : "Don’t have an account?";

  return (
    <>
      {triggerClassName && (
        <button
          className={triggerClassName}
          type="button"
          aria-haspopup="dialog"
          aria-controls={dialogId}
          disabled={isSubmitting}
          onClick={(event) => openLogin(event, "visitor")}
        >
          Log in
        </button>
      )}
      {organizerTrigger && (
        <button
          className={organizerTrigger.className}
          type="button"
          aria-haspopup="dialog"
          aria-controls={dialogId}
          disabled={isSubmitting}
          onClick={(event) => openLogin(event, "organizer")}
        >
          {organizerTrigger.label}
        </button>
      )}
      <Popup
        ref={dialogRef}
        id={dialogId}
        className={`${styles.dialog} ${headingFont.variable} ${markerFont.variable} ${textFont.variable}`}
        aria-labelledby={headingId}
        aria-describedby={goingEvent ? `${goingHintId} ${hintId}` : hintId}
        closeLabel={isSigningUp ? "Close sign-up" : "Close login"}
        onClose={(event) => {
          if (event.currentTarget.open) return;
          if (onDismiss) {
            onDismiss();
            return;
          }
          event.currentTarget.querySelector("form")?.reset();
          setLoginError("");
          setIsSigningUp(false);
        }}
      >
        <div className={styles.content}>
          <Image className={styles.brandMark} src="/koma-mark.svg" alt="" width={53} height={50} />
          {isSigningUp && <p className={styles.eyebrow}>Keep your plans close</p>}
          <h2 className={styles.heading} id={headingId} ref={headingRef} tabIndex={-1}>
            {isSigningUp ? "Sign up for KOMA" : loginTitle}
          </h2>
          {goingEvent && (
            <p className={styles.hint} id={goingHintId}>
              Log in or sign up to add <strong>{goingEvent.title}</strong> to Going.
            </p>
          )}
          {isOrganizer && !isSigningUp && (
            <p className={styles.hint}>Log in to publish and manage your events.</p>
          )}
          {!isSigningUp && (
            <p className={styles.hint} id={hintId}>
              {presetLogin
                ? <>Try the {role} demo with <strong>{demoLoginEmail}</strong> and password <strong>{demoLoginPassword}</strong>.</>
                : "Use the email and password saved in this browser."}
            </p>
          )}
          <form
            key={`${role}-${isSigningUp ? "sign-up" : "login"}`}
            className={styles.form}
            method="dialog"
            autoComplete="off"
            onInput={() => {
              setLoginError("");
              setGoingError("");
            }}
            onSubmit={handleSubmit}
          >
            <div className={styles.fields}>
              {isOrganizer && isSigningUp && (
                <label className={styles.field}>
                  Username (optional)
                  <input name="username" type="text" placeholder="Choose a username" maxLength={40} />
                </label>
              )}
              <label className={styles.field}>
                Email address
                <input
                  name="email"
                  type="email"
                  aria-invalid={Boolean(loginError) || undefined}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label className={styles.field}>
                Password
                <input
                  name="password"
                  type="password"
                  aria-invalid={Boolean(loginError) || undefined}
                  placeholder="Enter your password"
                  required
                />
              </label>
            </div>
            <p className={styles.error} role="alert">{loginError}</p>
            {!isSigningUp && !isOrganizer && (
              <button className={styles.reset} type="button" disabled>
                Forgot password?
              </button>
            )}
            {goingError && <p className={styles.error} role="alert">{goingError}</p>}
            <button
              className={isSigningUp || isOrganizer ? `${styles.submit} ${styles.signUpSubmit}` : styles.submit}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Please wait…" : isSigningUp ? "Create account" : "Log in"}
            </button>
          </form>
          {isSigningUp && (
            <p className={styles.demoNote} id={hintId}>
              Use sample details. Demo accounts are saved in this browser.
            </p>
          )}
          <p className={styles.accountPrompt}>
            {isSigningUp ? "Already have an account?" : signUpPrompt}{" "}
            <button
              className={styles.accountLink}
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setLoginError("");
                setGoingError("");
                setIsSigningUp(!isSigningUp);
              }}
            >
              {isSigningUp ? "Log in" : signUpLink}
            </button>
          </p>
          {!isOrganizer && !isSigningUp && organizerTrigger && (
            <p className={styles.accountPrompt}>
              Organizing an event?{" "}
              <button className={styles.accountLink} type="button" disabled={isSubmitting} onClick={() => {
                setLoginError("");
                setRole("organizer");
              }}>
                Organizer login
              </button>
            </p>
          )}
        </div>
      </Popup>
    </>
  );
}
