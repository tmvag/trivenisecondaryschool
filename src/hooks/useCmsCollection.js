import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db, firebaseReady } from "../firebase.js";

function timestamp(value) {
  if (value?.toMillis) return value.toMillis();
  const parsed = Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : 0;
}

// Public pages stay usable with the original local content until Firebase is configured
// and a published collection has been populated.
export default function useCmsCollection(collectionName, fallback = []) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    if (!firebaseReady || !db) { setItems(fallback); return undefined; }
    const q = query(collection(db, collectionName), where("status", "==", "published"));
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) { setItems(fallback); return; }
      const next = snapshot.docs.map((item) => {
        const value = { id: item.id, ...item.data() };
        if (value.imageUrl && !value.image) value.image = value.imageUrl;
        if (value.imageUrl && !value.src) value.src = value.imageUrl;
        if (value.name && !value.title) value.title = value.name;
        if (value.title && !value.label) value.label = value.title;
        if (value.level && !value.classes) value.classes = value.level;
        if (value.intro && !value.description) value.description = value.intro;
        return value;
      });
      if (collectionName === "navigation") next.sort((a,b) => (a.order ?? 999) - (b.order ?? 999));
      else next.sort((a,b) => timestamp(b.createdAt || b.updatedAt) - timestamp(a.createdAt || a.updatedAt));
      setItems(next);
    }, () => setItems(fallback));
  }, [collectionName]);
  return items;
}
