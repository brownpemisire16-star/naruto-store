"use client";

import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ensureGuest } from "@/lib/guest";

type CustomerOrder = {
  id: string;
  accountTitle: string;
  status: string;
  paymentMethod?: string;
  paymentProofUrl?: string;
  transactionReference?: string;
};

type OrderDelivery = {
  username?: string;
  password?: string;
  extraInfo?: string;
};

export default function OrdersClient() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [deliveries, setDeliveries] = useState<Record<string, OrderDelivery>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const user = await ensureGuest();
        const result = await getDocs(query(
          collection(db, "orders"),
          where("customerUid", "==", user.uid)
        ));

        const rows: CustomerOrder[] = result.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        } as CustomerOrder));

        if (!active) return;
        setOrders(rows);

        const released: Record<string, OrderDelivery> = {};
        for (const order of rows) {
          if (order.status === "paid") {
            const delivery = await getDoc(doc(db, "orderDeliveries", order.id));
            if (delivery.exists()) released[order.id] = delivery.data() as OrderDelivery;
          }
        }

        if (active) setDeliveries(released);
      } catch {
        if (active) setError("Could not load your orders. Try refreshing the page.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, []);

  if (loading) return <div className="market-message">Loading your orders...</div>;
  if (error) return <p className="form-error">{error}</p>;

  if (!orders.length) {
    return <div className="empty-market"><h3>NO ORDERS YET</h3><p>Your submitted orders will appear here.</p></div>;
  }

  return (
    <div className="order-list">
      {orders.map((order) => (
        <article className="order-card" key={order.id}>
          <span className="section-kicker">ORDER {order.id.slice(0, 8).toUpperCase()}</span>
          <h3>{order.accountTitle}</h3>
          <p>Payment method: <strong>{order.paymentMethod === "bank_transfer" ? "Bank transfer" : "Contact seller"}</strong></p>
          <p>Status: <strong>{String(order.status).toUpperCase()}</strong></p>

          {order.transactionReference && <p>Transaction reference: {order.transactionReference}</p>}

          {order.paymentProofUrl && (
            <p><a href={order.paymentProofUrl} target="_blank" rel="noreferrer">View submitted payment screenshot</a></p>
          )}

          {order.status === "pending" && (
            <p>Your order is awaiting administrator payment confirmation.</p>
          )}

          {order.status === "rejected" && (
            <p>This payment was not approved. Contact the store for assistance.</p>
          )}

          {deliveries[order.id] && (
            <div className="delivery-panel">
              <h4>ACCOUNT DETAILS RELEASED</h4>
              <p>Username / ID: <strong>{deliveries[order.id].username}</strong></p>
              <p>Password: <strong>{deliveries[order.id].password}</strong></p>
              {deliveries[order.id].extraInfo && <p>Extra information: {deliveries[order.id].extraInfo}</p>}
              <p className="form-note">Keep these details private and secure.</p>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
