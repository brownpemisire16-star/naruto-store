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
  const [listingLoading, setListingLoading] = useState(true);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("bank_transfer");
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId) {
      setListingLoading(false);
      return;
    }

    getDoc(doc(db, "listings", listingId)).then((snap) => {
      setListing(snap.exists()
        ? ({ id: snap.id, ...snap.data() } as CheckoutListing)
        : null);
      setListingLoading(false);
    }).catch(() => {
      setError("Could not load this listing. Please try again.");
      setListingLoading(false);
    });
  }, [listingId]);

  function selectProof(file: File | null) {
    setError("");
    if (!file) {
      setProof(null);
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setProof(null);
      setError("Choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setProof(null);
      setError("Your payment screenshot must be 8MB or smaller.");
      return;
    }
    setProof(file);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!listing || listing.status !== "available" || listing.published === false) {
      setError("This account is no longer available.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }

    if (contact.trim().replace(/\s/g, "").length < 7) {
      setError("Enter a valid contact number.");
      return;
    }

    if (method === "bank_transfer" && !proof) {
      setError("Upload your payment screenshot before submitting.");
      return;
    }

    setBusy(true);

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

  if (!listingId) {
    return (
      <div className="empty-market">
        Choose an account before checkout.
        <p><a href="/accounts" className="text-link">Browse available accounts</a></p>
      </div>
    );
  }

  if (listingLoading) return <div className="market-message">Loading order details...</div>;

  if (!listing || listing.status !== "available" || listing.published === false) {
    return (
      <div className="empty-market">
        <h3>ACCOUNT UNAVAILABLE</h3>
        <p>This account cannot currently be ordered.</p>
        <a href="/accounts" className="primary-button">VIEW ACCOUNTS</a>
      </div>
    );
  }

  return (
    <div className="checkout-layout">
      <aside className="checkout-summary">
        <span className="section-kicker">YOUR SELECTION</span>
        <h2>{listing.title}</h2>
        <div className="detail-price">₦{Number(listing.price).toLocaleString("en-NG")}</div>
        <p>Check your details carefully before submitting your order.</p>
      </aside>

      <form className="store-form checkout-form" onSubmit={submit}>
        <div className="checkout-step">
          <span>01</span>
          <div><h2>Customer information</h2><p>Enter the contact details the store can use to reach you.</p></div>
        </div>

        <label>Your full name
          <input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Enter your name" />
        </label>

        <label>Contact number
          <input required type="tel" minLength={7} maxLength={40} value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="tel" placeholder="Your WhatsApp or phone number" />
        </label>

        <div className="checkout-step">
          <span>02</span>
          <div><h2>Payment method</h2><p>Select how you want to arrange payment.</p></div>
        </div>

        <label>Payment method
          <select value={method} onChange={(e) => {
            setMethod(e.target.value as PaymentMethod);
            setError("");
          }}>
            <option value="bank_transfer">Bank transfer</option>
            <option value="contact_seller">Contact seller to arrange payment</option>
          </select>
        </label>

        {method === "bank_transfer" && (
          <>
            <PaymentDetails />

            <label>Transaction reference
              <input maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Enter transaction reference if available" />
            </label>

            <label>Payment screenshot (JPG, PNG or WEBP; max 8MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => selectProof(e.target.files?.[0] || null)}
              />
            </label>
            {proof && <p className="selected-proof">Selected: {proof.name}</p>}
          </>
        )}

        {method === "contact_seller" && <PaymentDetails />}

        <p className="form-note">
          Your order stays pending until the administrator reviews it.
          Never send your payment PIN or banking password.
        </p>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="primary-button checkout-submit" disabled={busy}>
          {busy ? "SUBMITTING..." : "SUBMIT ORDER"}
        </button>
      </form>
    </div>
  );
}
