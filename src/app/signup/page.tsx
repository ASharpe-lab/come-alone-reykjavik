import SignupForm from "@/components/organisms/SignupForm/SignupForm";
import styles from "./Signup.module.css";

export default function SignupPage() {
  return (
    <main className={styles.main}>
      <h1>Create a visitor account</h1>
      <SignupForm />
    </main>
  );
}