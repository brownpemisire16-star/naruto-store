"use client";

import { useState } from "react";

export default function PaymentDetails() {
  const [copied, setCopied] = useState(false);

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText("9061540308");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="contact-panel">
      <span className="section-kicker">STORE PAYMENT DETAILS</span>
      <h2>BANK TRANSFER</h2>
      <p><strong>Bank:</strong> PalmPay / Moniepoint</p>
      <p><strong>Account name:</strong> Kehinde Adefolajuwon</p>
      <p><strong>Account number:</strong> 9061540308</p>
      <button type="button" className="secondary-button" onClick={copyAccount}>
        {copied ? "COPIED" : "COPY ACCOUNT NUMBER"}
      </button>
      <p className="form-note">
        Confirm the account name before transferring. Never share your PIN or banking password.
      </p>
      <a
        className="primary-button"
        href="https://wa.me/2349061540308"
        target="_blank"
        rel="noreferrer"
      >
        CONTACT SELLER ON WHATSAPP
      </a>
    </section>
  );
}
