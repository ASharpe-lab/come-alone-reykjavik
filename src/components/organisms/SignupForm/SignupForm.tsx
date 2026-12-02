"use client";

import { useId, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import styles from "./SignupForm.module.css";

type Message = {
  type: "success" | "error";
  text: string;
};

export default function SignupForm() {
  const id = useId();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!fullName || fullName.length > 200) {
      setMessage({ type: "error", text: "Enter a name between 1 and 200 characters." });
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const { data, error } = await createClient().auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role: "visitor" } },
      });

      if (error) {
        setMessage({ type: "error", text: error.message });
        return;
      }

      form.reset();
      setMessage({
        type: "success",
        text: data.session
          ? "Your account has been created and you are signed in."
          : "If registration can be completed, check your email for a confirmation link.",
      });
    } catch (error) {
      console.error("Sign-up failed:", error);
      setMessage({ type: "error", text: "Unable to sign up. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-busy={pending}>
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>Full name</label>
        <input id={`${id}-name`} name="fullName" type="text" autoComplete="name" maxLength={200} required />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-email`}>Email address</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-password`}>Password</label>
        <input id={`${id}-password`} name="password" type="password" autoComplete="new-password" minLength={6} required />
      </div>
      <button className={styles.submit} type="submit" disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </button>
      {message && (
        <p className={message.type === "error" ? styles.error : styles.success} role={message.type === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}
    </form>
  );
}
