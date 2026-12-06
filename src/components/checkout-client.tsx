"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ensureGuest } from "@/lib/guest";
import PaymentDetails from "@/components/payment-details";

type CheckoutListing = {
  id: string;
  title: string;
  price: number;
  status: string;
  published?: boolean;
};

type PaymentMethod = "contact_seller" | "bank_transfer";

export default function CheckoutClient() {
  const params = useSearchParams();
  const router = useRouter();
  const listingId = params.get("listing") || "";
  const [listing, setListing] = useState<CheckoutListing | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("bank_transfer");
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) return;
    getDoc(doc(db, "listings", listingId)).then((snap) => {
      setListing(snap.exists()
        ? ({ id: snap.id, ...snap.data() } as CheckoutListing)
        : null);
    }).catch(() => setError("Could not load this listing."));
  }, [listingId]);

  async function submit(e: FormEvent) {
    e.preventDefault();

    if (!listing || listing.status !== "available" || listing.published === false) {
      setError("This account is no longer available.");
      return;
    }

    if (method === "bank_transfer" && !proof) {
      setError("Upload your payment screenshot before submitting.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const user = await ensureGuest();
      let paymentProofUrl = "";

      if (method === "bank_transfer" && proof) {
        const token = await user.getIdToken();
        const uploadForm = new FormData();
        uploadForm.append("file", proof);

        const response = await fetch("/api/payment-proof", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: uploadForm,
        });

        const responseText = await response.text();
        let result: { error?: string; url?: string } = {};

        if (responseText.trim()) {
          try {
            result = JSON.parse(responseText);
          } catch {
            throw new Error(`Payment upload returned an unreadable response (HTTP ${response.status}).`);
          }
        }

        if (!response.ok) {
          throw new Error(result.error || `Payment screenshot upload failed (HTTP ${response.status}).`);
        }

        if (typeof result.url !== "string" || !result.url.startsWith("https://")) {
          throw new Error("The payment image service did not return a valid image URL.");
        }

        paymentProofUrl = result.url;
      }

      const orderData: Record<string, unknown> = {
        listingId,
        accountTitle: listing.title,
        customerUid: user.uid,
        customerName: name.trim(),
        customerContact: contact.trim(),
        paymentMethod: method,
        status: "pending",
        createdAt: serverTimestamp(),
      };

      if (method === "bank_transfer") {
        orderData.paymentProofUrl = paymentProofUrl;
        orderData.transactionReference = reference.trim();
        orderData.paymentSubmittedAt = serverTimestamp();
      }

      const order = await addDoc(collection(db, "orders"), orderData);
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
    <div>
      <form className="store-form" onSubmit={submit}>
        <h2>{listing.title}</h2>
        <p>Price: <strong>₦{Number(listing.price).toLocaleString("en-NG")}</strong></p>

        <label>Your name
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label>Contact number
          <input required maxLength={40} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Your WhatsApp or phone number" />
        </label>

        <label>Payment method
          <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            <option value="bank_transfer">Bank transfer</option>
            <option value="contact_seller">Contact seller to arrange payment</option>
          </select>
        </label>

        {method === "bank_transfer" && (
          <>
            <PaymentDetails />

            <label>Transaction reference
              <input maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Enter transaction reference" />
            </label>

            <label>Payment screenshot (JPG, PNG or WEBP; max 8MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => setProof(e.target.files?.[0] || null)}
              />
            </label>
          </>
        )}

        {method === "contact_seller" && (
          <PaymentDetails />
        )}

        <p className="form-note">
          Your order stays pending until the administrator checks your payment.
          Never send your payment PIN or banking password.
        </p>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" disabled={busy}>
          {busy ? "SUBMITTING..." : "SUBMIT ORDER"}
        </button>
      </form>
    </div>
  );
}
