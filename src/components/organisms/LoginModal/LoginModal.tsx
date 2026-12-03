"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import SignupForm from "@/components/organisms/SignupForm/SignupForm";
import { createClient } from "@/lib/supabase/client";
import styles from "./LoginModal.module.css";

export default function LoginModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const loginTriggerRef = useRef<HTMLButtonElement>(null);
  const returnFocusAfterLogout = useRef(false);
  const [view, setView] = useState<"login" | "signup">("login");
  const [pending, setPending] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [authState, setAuthState] = useState<"loading" | "signed-in" | "signed-out" | "error">("loading");
  const [logoutPending, setLogoutPending] = useState(false);
  const [authError, setAuthError] = useState("");
  const [sessionCheck, setSessionCheck] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let authChanged = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      authChanged = true;
      if (active) setAuthState(session ? "signed-in" : "signed-out");
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authChanged) return;
      if (error) {
        console.error("Could not read the session:", error);
        setAuthState("error");
        return;
      }
      setAuthState(data.session ? "signed-in" : "signed-out");
    }).catch((error: unknown) => {
      if (!active || authChanged) return;
      console.error("Could not read the session:", error);
      setAuthState("error");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [sessionCheck]);

  useEffect(() => {
    if (dialogRef.current?.open) headingRef.current?.focus();
  }, [view]);

  useEffect(() => {
    if (authState === "signed-out" && returnFocusAfterLogout.current) {
      loginTriggerRef.current?.focus();
      returnFocusAfterLogout.current = false;
    }
  }, [authState]);

  function openDialog() {
    setView("login");
    setLoginError("");
    dialogRef.current?.showModal();
  }

  async function handleLogout() {
    if (logoutPending) return;
    setLogoutPending(true);
    setAuthError("");
    returnFocusAfterLogout.current = true;

    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        returnFocusAfterLogout.current = false;
        console.error("Logout failed:", error);
        setAuthError("Unable to log out. Please try again.");
        return;
      }
      dialogRef.current?.close();
      router.replace("/");
      router.refresh();
    } catch (error) {
      returnFocusAfterLogout.current = false;
      console.error("Logout failed:", error);
      setAuthError("Unable to log out. Please try again.");
    } finally {
      setLogoutPending(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    setPending(true);
    setLoginError("");

    try {
      const { error } = await createClient().auth.signInWithPassword({ email, password });
      if (error) {
        setLoginError(
          error.code === "invalid_credentials"
            ? "Incorrect email or password."
            : "Unable to log in. Please check your details and try again.",
        );
        return;
      }

      dialogRef.current?.close();
      router.push("/account/visitor");
      router.refresh();
    } catch (error) {
      console.error("Login failed:", error);
      setLoginError("Unable to log in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {authState === "loading" && <span role="status">Loading account...</span>}
      {authState === "signed-out" && (
        <button ref={loginTriggerRef} className={styles.trigger} type="button" onClick={openDialog}>
          Log in
        </button>
      )}
      {authState === "signed-in" && (
        <button className={styles.trigger} type="button" onClick={handleLogout} disabled={logoutPending}>
          {logoutPending ? "Logging out..." : "Log out"}
        </button>
      )}
      {authState === "error" && (
        <span role="alert">
          Could not check your session.{" "}
          <button className={styles.trigger} type="button" onClick={() => {
            setAuthState("loading");
            setSessionCheck((count) => count + 1);
          }}>
            Try again
          </button>
        </span>
      )}
      {authError && <span role="alert">{authError}</span>}
      <dialog
        className={styles.dialog}
        ref={dialogRef}
        aria-labelledby="auth-dialog-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
      >
        <button className={styles.close} type="button" onClick={() => dialogRef.current?.close()} aria-label="Close dialog">
          ×
        </button>
        <Image className={styles.logo} src="/koma-mark.svg" alt="" width={40} height={38} />
        <h2 className={styles.heading} id="auth-dialog-title" ref={headingRef} tabIndex={-1}>
          {view === "login" ? "Log in to KOMA" : "Join KOMA"}
        </h2>
        {view === "login" ? (
          <>
            <form className={styles.loginForm} onSubmit={handleLogin} aria-busy={pending}>
              <label htmlFor="login-email">Email address</label>
              <input id="login-email" name="email" type="email" autoComplete="email" required />
              <label htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password" autoComplete="current-password" required />
              <button type="submit" disabled={pending}>
                {pending ? "Logging in..." : "Log in"}
              </button>
              {loginError && <p className={styles.error} role="alert">{loginError}</p>}
            </form>
            <p className={styles.switch}>
              Don’t have an account?{" "}
              <button type="button" onClick={() => setView("signup")}>Sign up</button>
            </p>
          </>
        ) : (
          <>
            <SignupForm />
            <p className={styles.switch}>
              Already have an account?{" "}
              <button type="button" onClick={() => setView("login")}>Log in</button>
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
