"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Listing = {
  title: string;
  description: string;
  price: number;
  negotiable: boolean;
  images: string[];
  status: string;
};

export default function AccountDetailClient() {
  const params = useParams();
  const id = String(params.id || "");
  const [item, setItem] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    return onSnapshot(doc(db, "listings", id), (snap) => {
      setItem(snap.exists() ? snap.data() as Listing : null);
      setLoading(false);
    }, () => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-content">Loading account...</div>;

  if (!item || item.status !== "available") {
    return (
      <section className="page-content">
        <div className="empty-market">
          <h3>ACCOUNT NOT AVAILABLE</h3>
          <p>This listing may no longer exist or may have been sold.</p>
          <Link href="/accounts" className="primary-button">VIEW ACCOUNTS</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero">
        <span className="section-kicker">ACCOUNT INFORMATION</span>
        <h1>{item.title}</h1>
        <p>Review the listing before placing your order.</p>
      </section>
      <section className="account-detail page-content">
        <div className="account-gallery">
          {item.images?.length
            ? item.images.map((url, i) => <img key={url} src={url} alt={`${item.title} photo ${i + 1}`} />)
            : <div className="listing-image"><span>N</span></div>}
        </div>
        <div className="account-summary">
          <span className="section-kicker">AVAILABLE ACCOUNT</span>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
          <div className="detail-price">₦{Number(item.price).toLocaleString("en-NG")}</div>
          <p>{item.negotiable ? "Price is negotiable." : "Fixed price."}</p>
          <Link href={`/checkout?listing=${id}`} className="primary-button">CONTINUE TO ORDER ↗</Link>
        </div>
      </section>
    </>
  );
}
