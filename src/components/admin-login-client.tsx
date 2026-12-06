"use client";

import { FormEvent, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user.uid !== process.env.NEXT_PUBLIC_ADMIN_UID) {
        await signOut(auth);
        throw new Error("This account is not authorized as the store administrator.");
      }
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally { setBusy(false); }
  }

  return (
    <form className="store-form admin-login" onSubmit={submit}>
      <span className="section-kicker">PRIVATE ADMIN ACCESS</span>
      <h2>NARUTO STORE ADMIN</h2>
      <label>Admin email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button" disabled={busy}>{busy ? "SIGNING IN..." : "SIGN IN"}</button>
    </form>
  );
}
