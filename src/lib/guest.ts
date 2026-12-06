import { signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase";

export async function ensureGuest() {
  if (auth.currentUser) return auth.currentUser;
  const result = await signInAnonymously(auth);
  return result.user;
}
