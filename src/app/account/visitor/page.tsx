import { Suspense } from "react";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function VisitorAccount() {
  await connection();
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    if (isAuthSessionMissingError(error) || error.status === 401 || error.status === 403) {
      redirect("/");
    }
    throw error;
  }
  if (!user) redirect("/");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile || profile.role !== "visitor") {
    return <p>Access denied: a visitor account is required.</p>;
  }

  return <h1>Visitor Account</h1>;
}

export default function VisitorAccountPage() {
  return (
    <main>
      <Suspense fallback={<p>Loading account...</p>}>
        <VisitorAccount />
      </Suspense>
    </main>
  );
}
