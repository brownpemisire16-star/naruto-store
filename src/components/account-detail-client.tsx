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
  published: boolean;
};

function GalleryPhoto({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <div className="gallery-photo-fallback">IMAGE UNAVAILABLE</div>;
  }

  return (
    <img
      src={url}
      alt={title}
      onError={() => setFailed(true)}
    />
  );
}

export default function AccountDetailClient() {
  const params = useParams();
  const id = String(params.id || "");
  const [item, setItem] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    return onSnapshot(doc(db, "listings", id), (snap) => {
      if (!snap.exists()) {
        setItem(null);
      } else {
        const data = snap.data();
        const images = Array.isArray(data.images)
          ? data.images.filter((url): url is string =>
              typeof url === "string" && url.startsWith("https://"))
          : [];

        setItem({ ...data, images } as Listing);
        setSelectedImage(0);
      }
      setLoading(false);
    }, (error) => {
      console.error("Account details error:", error);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="page-content">Loading account...</div>;

  if (!item || item.status !== "available" || item.published !== true) {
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

  const safePrice = Number(item.price);

  return (
    <>
      <section className="page-hero">
        <span className="section-kicker">ACCOUNT INFORMATION</span>
        <h1>{item.title}</h1>
        <p>Review the account photos, description and price before placing your order.</p>
      </section>

      <section className="account-detail page-content">
        <div className="account-gallery-wrap">
          <div className="account-main-photo">
            {item.images.length ? (
              <GalleryPhoto
                url={item.images[selectedImage] || item.images[0]}
                title={`${item.title} photo ${selectedImage + 1}`}
              />
            ) : (
              <div className="gallery-photo-fallback">NO PHOTOS AVAILABLE</div>
            )}
          </div>

          {item.images.length > 1 && (
            <div className="account-thumbnails">
              {item.images.map((url, i) => (
                <button
                  type="button"
                  key={`${url}-${i}`}
                  className={selectedImage === i ? "active" : ""}
                  onClick={() => setSelectedImage(i)}
                  aria-label={`View photo ${i + 1}`}
                >
                  <img src={url} alt={`${item.title} thumbnail ${i + 1}`} loading="lazy" />
                </button>
              ))}
            </div>
          )}
          <p className="gallery-count">
            {item.images.length} account photo(s)
          </p>
        </div>

        <div className="account-summary">
          <span className="section-kicker">AVAILABLE ACCOUNT</span>
          <h2>{item.title}</h2>
          <p className="account-description">{item.description}</p>
          <div className="detail-price">
            ₦{(Number.isFinite(safePrice) ? safePrice : 0).toLocaleString("en-NG")}
          </div>
          <p className="price-condition">
            {item.negotiable ? "Price is negotiable." : "Fixed price."}
          </p>
          <div className="account-detail-note">
            <strong>BEFORE YOU ORDER</strong>
            <p>Review the available photos and account information. Payment is checked by the store administrator before account details are released.</p>
          </div>
          <Link href={`/checkout?listing=${id}`} className="primary-button account-order-button">
            CONTINUE TO ORDER ↗
          </Link>
          <Link href="/accounts" className="back-market-link">← BACK TO ACCOUNTS</Link>
        </div>
      </section>
    </>
  );
}
