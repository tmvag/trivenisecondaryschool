import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db, firebaseReady } from "../firebase.js";

function timestamp(value) {
  if (value?.toMillis) return value.toMillis();
  if (value?.seconds) return value.seconds * 1000;
  const parsed = Date.parse(value || "");
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortItems(items, collectionName) {
  return items.sort((a, b) => {
    if (collectionName === "navigation") return (a.order ?? 999) - (b.order ?? 999);
    const aTime = timestamp(a.createdAt) || timestamp(a.updatedAt) || timestamp(a.isoDate) || timestamp(a.date);
    const bTime = timestamp(b.createdAt) || timestamp(b.updatedAt) || timestamp(b.isoDate) || timestamp(b.date);
    return bTime - aTime;
  });
}

// Keep local starter content visible until Firebase has published content.
// Notices also include older records whose status was left unset before the
// publish workflow was introduced. Two constrained listeners preserve public
// Firestore security rules while combining all published and legacy notices.
export default function useCmsCollection(collectionName, fallback = []) {
  const [items, setItems] = useState(fallback);

  useEffect(() => {
    if (!firebaseReady || !db) {
      setItems(fallback);
      return undefined;
    }

    const source = collection(db, collectionName);
    if (collectionName === "notices") {
      let publishedDocs = [];
      let legacyDocs = [];
      let publishedReady = false;
      let legacyReady = false;
      const publishCombined = () => {
        if (!publishedReady || !legacyReady) return;
        const merged = new Map();
        [...legacyDocs, ...publishedDocs].forEach((item) => merged.set(item.id, item));
        const next = sortItems(Array.from(merged.values()), collectionName);
        setItems(next.length ? next : fallback);
      };
      const stopPublished = onSnapshot(query(source, where("status", "==", "published")), (snapshot) => {
        publishedDocs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        publishedReady = true;
        publishCombined();
      }, () => {
        publishedReady = true;
        publishCombined();
      });
      const stopLegacy = onSnapshot(query(source, where("status", "==", null)), (snapshot) => {
        legacyDocs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        legacyReady = true;
        publishCombined();
      }, () => {
        legacyReady = true;
        publishCombined();
      });
      return () => {
        stopPublished();
        stopLegacy();
      };
    }

    const q = query(source, where("status", "==", "published"));
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setItems(fallback);
        return;
      }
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
      setItems(sortItems(next, collectionName));
    }, () => setItems(fallback));
  }, [collectionName]);

  return items;
}
