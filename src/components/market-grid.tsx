"use client";

import { useEffect, useMemo, useState } from "react";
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

  if (!url || failed) return <span className="image-fallback">N</span>;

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
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [negotiableOnly, setNegotiableOnly] = useState(false);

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

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    const result = items.filter((item) => {
      const matchesSearch = !term ||
        item.title.toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term);
      const matchesNegotiable = !negotiableOnly || item.negotiable;
      return matchesSearch && matchesNegotiable;
    });

    if (sort === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [items, search, sort, negotiableOnly]);

  if (loading) return <div className="market-message">Loading accounts...</div>;

  return (
    <>
      {!maxItems && (
        <div className="market-filters">
          <label className="market-search">
            <span>SEARCH ACCOUNTS</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by account name or details..."
            />
          </label>
          <label className="market-sort">
            <span>SORT BY</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Account name</option>
            </select>
          </label>
          <label className="market-check">
            <input
              type="checkbox"
              checked={negotiableOnly}
              onChange={(e) => setNegotiableOnly(e.target.checked)}
            />
            Negotiable only
          </label>
          <div className="market-results">
            {filteredItems.length} account(s) found
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSort("featured");
                setNegotiableOnly(false);
              }}
            >
              CLEAR FILTERS
            </button>
          </div>
        </div>
      )}

      {!filteredItems.length ? (
        <div className="empty-market">
          <div className="empty-icon">N</div>
          <h3>{items.length ? "NO MATCHING ACCOUNTS" : "NO ACCOUNTS AVAILABLE YET"}</h3>
          <p>
            {items.length
              ? "Try another search or clear your filters."
              : "New listings will appear here when the store administrator publishes them."}
          </p>
        </div>
      ) : (
        <div className="listing-grid">
          {filteredItems.map((item) => (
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
      )}
    </>
  );
}
