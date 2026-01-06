
import { db, isFirebaseConfigured } from '../firebaseConfig';
import { 
  collection, 
  addDoc, 
  onSnapshot,
  query,
  orderBy,
  setDoc,
  doc,
  getDocs,
  where,
  updateDoc
} from "firebase/firestore";
import { User, Medicine, Order, MarketplaceItem, OrderStatus } from '../types';

const getLocal = (k: string) => JSON.parse(localStorage.getItem(k) || '[]');
const setLocal = (k: string, d: any) => localStorage.setItem(k, JSON.stringify(d));

export const saveUser = async (user: User) => {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, "users", user.id), user);
    } catch (e: any) {
      if (e.code === 'permission-denied') {
        console.warn("⚠️ Firestore API not enabled or permissions missing. Using Local Storage.");
      }
      const u = getLocal('mock_users');
      u.push(user);
      setLocal('mock_users', u);
    }
  } else {
    const u = getLocal('mock_users');
    u.push(user);
    setLocal('mock_users', u);
  }
};

export const subscribeToMedicines = (callback: (meds: Medicine[]) => void) => {
  if (isFirebaseConfigured && db) {
    try {
      return onSnapshot(query(collection(db, "medicines")), (snap) => {
        callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Medicine)));
      }, (error) => {
        console.warn("Firestore listener error:", error);
        callback(getLocal('mock_medicines'));
      });
    } catch (e) {
      callback(getLocal('mock_medicines'));
      return () => {};
    }
  } else {
    callback(getLocal('mock_medicines'));
    return () => {};
  }
};

export const createOrder = async (order: Order) => {
  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "orders"), { ...order, timestamp: new Date().toISOString() });
    } catch (e) {
      const o = getLocal('mock_orders');
      o.push(order);
      setLocal('mock_orders', o);
    }
  } else {
    const o = getLocal('mock_orders');
    o.push(order);
    setLocal('mock_orders', o);
  }
};

export const saveMedicines = async (meds: Medicine[]) => {
  if (isFirebaseConfigured && db) {
    try {
      for (const med of meds) {
        await addDoc(collection(db, "medicines"), med);
      }
    } catch (e) {
      const current = getLocal('mock_medicines');
      setLocal('mock_medicines', [...current, ...meds]);
    }
  } else {
    const current = getLocal('mock_medicines');
    setLocal('mock_medicines', [...current, ...meds]);
  }
};

export const subscribeToMarketplace = (callback: (items: MarketplaceItem[]) => void) => {
  if (isFirebaseConfigured && db) {
    try {
      return onSnapshot(query(collection(db, "marketplace"), orderBy("createdAt", "desc")), (snap) => {
        callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as MarketplaceItem)));
      }, (error) => {
        callback(getLocal('mock_marketplace'));
      });
    } catch (e) {
      callback(getLocal('mock_marketplace'));
      return () => {};
    }
  } else {
    callback(getLocal('mock_marketplace'));
    return () => {};
  }
};

export const saveMarketplaceItem = async (item: MarketplaceItem) => {
  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "marketplace"), item);
    } catch (e) {
      const items = getLocal('mock_marketplace');
      items.push(item);
      setLocal('mock_marketplace', items);
    }
  } else {
    const items = getLocal('mock_marketplace');
    items.push(item);
    setLocal('mock_marketplace', items);
  }
};
