"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ensureGuest } from "@/lib/guest";

type CheckoutListing = {
  id: string;
  title: string;
  price: number;
  status: string;
};

type PaymentMethod = "contact_seller" | "bank_transfer";

export default function CheckoutClient() {
  const params = useSearchParams();
  const router = useRouter();
  const listingId = params.get("listing") || "";
  const [listing, setListing] = useState<CheckoutListing | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("contact_seller");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) return;
    getDoc(doc(db, "listings", listingId)).then((snap) => {
      setListing(snap.exists() ? ({ id: snap.id, ...snap.data() } as CheckoutListing) : null);
    }).catch(() => setError("Could not load this listing."));
  }, [listingId]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!listing || listing.status !== "available") return setError("This account is no longer available.");
    setBusy(true); setError("");
    try {
      const user = await ensureGuest();
      const order = await addDoc(collection(db, "orders"), {
        listingId,
        accountTitle: listing.title,
        customerUid: user.uid,
        customerName: name.trim(),
        customerContact: contact.trim(),
        paymentMethod: method,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      router.push(`/orders?new=${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit order.");
    } finally {
      setBusy(false);
    }
  }

  if (!listingId) return <div className="empty-market">Choose an account before checkout.</div>;
  if (!listing) return <div className="market-message">Loading order details...</div>;

  return (
    <form className="store-form" onSubmit={submit}>
      <h2>{listing.title}</h2>
      <p>Price: <strong>₦{Number(listing.price).toLocaleString("en-NG")}</strong></p>
      <label>Your name<input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Contact number<input required maxLength={40} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Your WhatsApp or phone number" /></label>
      <label>Payment arrangement
        <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
          <option value="contact_seller">Contact seller to arrange payment</option>
          <option value="bank_transfer">Bank transfer (details provided by seller)</option>
        </select>
      </label>
      <p className="form-note">Your order will remain pending until the administrator confirms payment. Never send your payment PIN or banking password.</p>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button" disabled={busy}>{busy ? "SUBMITTING..." : "PLACE ORDER"}</button>
    </form>
  );
}
