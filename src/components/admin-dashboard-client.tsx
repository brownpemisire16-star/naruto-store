"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import {
  EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  signOut, updatePassword
} from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getDoc, onSnapshot,
  serverTimestamp, setDoc, updateDoc
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";

type Listing = {
  id: string;
  title: string;
  description?: string;
  price: number;
  negotiable?: boolean;
  published: boolean;
  images: string[];
  status: string;
};

type StoreOrder = {
  id: string;
  listingId: string;
  accountTitle: string;
  customerUid: string;
  customerName: string;
  customerContact: string;
  paymentMethod: string;
  status: string;
  paymentProofUrl?: string;
  transactionReference?: string;
};

export default function AdminDashboardClient() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [editingId, setEditingId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [negotiable, setNegotiable] = useState(false);
  const [published, setPublished] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [accountUsername, setAccountUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [extraInfo, setExtraInfo] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      if (!current || current.uid !== process.env.NEXT_PUBLIC_ADMIN_UID) {
        if (current) await signOut(auth);
        setUser(null); setChecking(false);
        router.replace("/admin/login");
        return;
      }
      setUser(current); setChecking(false);
    });
    return unsubscribe;
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const a = onSnapshot(collection(db, "listings"), (snap) => {
      setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Listing)));
    });
    const b = onSnapshot(collection(db, "orders"), (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() } as StoreOrder)));
    });
    return () => { a(); b(); };
  }, [user]);

  function resetForm() {
    setEditingId(""); setTitle(""); setDescription(""); setPrice("");
    setNegotiable(false); setPublished(true); setImages([]);
    setAccountUsername(""); setAccountPassword(""); setExtraInfo("");
  }

  function editListing(item: Listing) {
    setEditingId(item.id); setTitle(item.title || "");
    setDescription(item.description || ""); setPrice(String(item.price ?? ""));
    setNegotiable(!!item.negotiable); setPublished(!!item.published);
    setImages(item.images || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    if (!user) {
      setMessage("Admin session is unavailable. Please sign in again.");
      return;
    }
    setBusy(true); setMessage("Uploading images...");
    try {
      const token = await user.getIdToken();
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const form = new FormData(); form.append("file", file);
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });
        const responseText = await response.text();
        let result: { error?: string; url?: string } = {};

        if (responseText.trim()) {
          try {
            result = JSON.parse(responseText);
          } catch {
            throw new Error(`Image upload returned an unreadable response (HTTP ${response.status}).`);
          }
        }

        if (!response.ok) {
          throw new Error(result.error || `Image upload failed (HTTP ${response.status}).`);
        }

        if (typeof result.url !== "string" || !result.url.startsWith("https://")) {
          throw new Error("Image service did not return a valid image URL.");
        }
        uploaded.push(result.url);
      }
      setImages((old) => [...old, ...uploaded]);
      setMessage(`${uploaded.length} image(s) uploaded.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally { setBusy(false); }
  }

  async function saveListing(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim() || Number(price) <= 0) {
      setMessage("Enter a title, description and valid price."); return;
    }
    setBusy(true); setMessage("");
    try {
      const payload = {
        title: title.trim(), description: description.trim(),
        price: Number(price), negotiable, published,
        images: images.filter((url) => typeof url === "string" && url.startsWith("https://")),
        status: "available",
        updatedAt: serverTimestamp(),
      };
      const savedImageCount = payload.images.length;
      let id = editingId;
      if (editingId) {
        await updateDoc(doc(db, "listings", editingId), payload);
      } else {
        const created = await addDoc(collection(db, "listings"), {
          ...payload, createdAt: serverTimestamp(),
        });
        id = created.id;
      }

      if (accountUsername.trim() || accountPassword.trim() || extraInfo.trim()) {
        await setDoc(doc(db, "accountCredentials", id), {
          username: accountUsername.trim(),
          password: accountPassword,
          extraInfo: extraInfo.trim(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }
      resetForm();
      setMessage(`Listing saved successfully. ${savedImageCount} photo(s) saved with this listing.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save listing.");
    } finally { setBusy(false); }
  }

  async function removeListing(id: string) {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await deleteDoc(doc(db, "listings", id));
      await deleteDoc(doc(db, "accountCredentials", id));
      setMessage("Listing deleted.");
    } catch { setMessage("Could not delete listing."); }
  }

  async function updateOrder(order: StoreOrder, nextStatus: "paid" | "rejected") {
    setBusy(true); setMessage("");
    try {
      if (nextStatus === "paid") {
        const credential = await getDoc(doc(db, "accountCredentials", order.listingId));
        if (!credential.exists()) {
          throw new Error("Add the account login details to this listing before approving payment.");
        }
        const secret = credential.data();
        await setDoc(doc(db, "orderDeliveries", order.id), {
          customerUid: order.customerUid,
          username: secret.username,
          password: secret.password,
          extraInfo: secret.extraInfo || "",
          releasedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, "listings", order.listingId), {
          status: "sold", published: false, updatedAt: serverTimestamp(),
        });
      }
      await updateDoc(doc(db, "orders", order.id), {
        status: nextStatus, updatedAt: serverTimestamp(),
      });
      setMessage(nextStatus === "paid" ? "Payment approved and account details released." : "Order rejected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update order.");
    } finally { setBusy(false); }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) return setMessage("Use at least 6 characters for the new password.");
    if (newPassword !== confirmPassword) return setMessage("The new passwords do not match.");
    if (!user?.email) return setMessage("Admin email is unavailable.");
    setBusy(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setMessage("Admin password changed successfully. No Gmail verification was required.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Password change failed.");
    } finally { setBusy(false); }
  }

  async function logout() {
    await signOut(auth);
    router.replace("/admin/login");
  }

  if (checking || !user) return <main className="admin-page">Checking admin access...</main>;

  return (
    <main className="admin-page">
      <header className="admin-top">
        <div><span className="section-kicker">PRIVATE CONTROL CENTRE</span><h1>NARUTO <b>ADMIN</b></h1></div>
        <button className="secondary-button" onClick={logout}>SIGN OUT</button>
      </header>

      {message && <p className="admin-message">{message}</p>}

      <section className="admin-panel">
        <span className="section-kicker">{editingId ? "EDIT LISTING" : "NEW LISTING"}</span>
        <h2>{editingId ? "UPDATE ACCOUNT" : "ADD ACCOUNT"}</h2>
        <form className="store-form" onSubmit={saveListing}>
          <label>Account title<input required value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label>Description<textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <label>Price in naira<input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
          <label className="check-line"><input type="checkbox" checked={negotiable} onChange={(e) => setNegotiable(e.target.checked)} /> Negotiable price</label>
          <label className="check-line"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Publish listing publicly</label>
          <label>Account photos (multiple allowed)<input type="file" accept="image/*" multiple onChange={(e) => uploadFiles(e.target.files)} /></label>
          <p className="form-note">After uploading photos, press CREATE LISTING or SAVE CHANGES to publish the photos with the account. Current photos: {images.length}.</p>
          <div className="admin-image-row">
            {images.map((url) => <div key={url}><img src={url} alt="Listing preview" /><button type="button" onClick={() => setImages((old) => old.filter((x) => x !== url))}>Remove</button></div>)}
          </div>
          <h3>Private account login details</h3>
          <p className="form-note">These details are never shown on public listings. They are released to the buyer only after you approve payment.</p>
          <label>Account username / ID<input value={accountUsername} onChange={(e) => setAccountUsername(e.target.value)} /></label>
          <label>Account password<input type="password" value={accountPassword} onChange={(e) => setAccountPassword(e.target.value)} /></label>
          <label>Extra delivery information<textarea rows={2} value={extraInfo} onChange={(e) => setExtraInfo(e.target.value)} /></label>
          <div className="form-actions">
            <button className="primary-button" disabled={busy}>{busy ? "PLEASE WAIT..." : editingId ? "SAVE CHANGES" : "CREATE LISTING"}</button>
            {editingId && <button type="button" className="secondary-button" onClick={resetForm}>CANCEL EDIT</button>}
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <span className="section-kicker">INVENTORY</span><h2>MANAGE LISTINGS ({listings.length})</h2>
        <div className="admin-items">
          {listings.map((item) => (
            <article className="admin-item" key={item.id}>
              <div><strong>{item.title}</strong><p>₦{Number(item.price).toLocaleString("en-NG")} · {item.status} · {item.published ? "Published" : "Hidden"}</p></div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => editListing(item)}>EDIT</button>
                <button className="danger-button" onClick={() => removeListing(item.id)}>DELETE</button>
              </div>
            </article>
          ))}
          {!listings.length && <p>No listings created yet.</p>}
        </div>
      </section>

      <section className="admin-panel">
        <span className="section-kicker">CUSTOMER PURCHASES</span><h2>ORDERS ({orders.length})</h2>
        <div className="admin-items">
          {orders.map((order) => (
            <article className="admin-item order-admin" key={order.id}>
              <div>
                <strong>{order.accountTitle}</strong>
                <p>{order.customerName} · {order.customerContact}</p>
                <p>Payment: {order.paymentMethod} · Status: {order.status}</p>
                {order.transactionReference && (
                  <p>Transaction reference: {order.transactionReference}</p>
                )}
                {order.paymentProofUrl && (
                  <p>
                    <a href={order.paymentProofUrl} target="_blank" rel="noreferrer">
                      VIEW PAYMENT SCREENSHOT
                    </a>
                  </p>
                )}
                <small>Order: {order.id}</small>
              </div>
              {order.status === "pending" && (
                <div className="form-actions">
                  <button className="primary-button" disabled={busy} onClick={() => updateOrder(order, "paid")}>CONFIRM PAYMENT</button>
                  <button className="danger-button" disabled={busy} onClick={() => updateOrder(order, "rejected")}>REJECT</button>
                </div>
              )}
            </article>
          ))}
          {!orders.length && <p>No customer orders yet.</p>}
        </div>
      </section>

      <section className="admin-panel">
        <span className="section-kicker">ACCOUNT SECURITY</span><h2>CHANGE ADMIN PASSWORD</h2>
        <form className="store-form" onSubmit={changePassword}>
          <label>Current password<input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
          <label>New password<input type="password" minLength={6} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></label>
          <label>Confirm new password<input type="password" minLength={6} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></label>
          <button className="primary-button" disabled={busy}>CHANGE PASSWORD</button>
        </form>
      </section>
    </main>
  );
}
