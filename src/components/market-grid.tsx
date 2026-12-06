"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  collection, limit, onSnapshot, query, where
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  negotiable: boolean;
  images: string[];
};

function ListingPhoto({ url, title }: { url?: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return <span className="image-fallback">N</span>;
  }

  return (
    <img
      src={url}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function MarketGrid({ maxItems }: { maxItems?: number }) {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const base = [
      where("published", "==", true),
      where("status", "==", "available"),
    ];
    const q = maxItems
      ? query(collection(db, "listings"), ...base, limit(maxItems))
      : query(collection(db, "listings"), ...base);

    return onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map((d) => {
        const data = d.data();
        const images = Array.isArray(data.images)
          ? data.images.filter((url): url is string =>
              typeof url === "string" && url.startsWith("https://"))
          : [];

        return { id: d.id, ...data, images } as Listing;
      }));
      setLoading(false);
    }, (error) => {
      console.error("Public listings error:", error);
      setLoading(false);
    });
  }, [maxItems]);

  if (loading) return <div className="market-message">Loading accounts...</div>;

  if (!items.length) {
    return (
      <div className="empty-market">
        <div className="empty-icon">N</div>
        <h3>NO ACCOUNTS AVAILABLE YET</h3>
        <p>New listings will appear here when the store administrator publishes them.</p>
      </div>
    );
  }

  return (
    <div className="listing-grid">
      {items.map((item) => (
        <Link className="listing-card" href={`/account/${item.id}`} key={item.id}>
          <div className="listing-image">
            <ListingPhoto url={item.images?.[0]} title={item.title} />
          </div>
          <div className="listing-info">
            <span className="section-kicker">AVAILABLE ACCOUNT</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <div className="listing-price">
              <strong>₦{Number(item.price).toLocaleString("en-NG")}</strong>
              <span>{item.negotiable ? "Negotiable" : "Fixed price"}</span>
            </div>
            <span className="outline-button">VIEW ACCOUNT ↗</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
