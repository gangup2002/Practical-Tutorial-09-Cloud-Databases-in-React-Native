
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    Unsubscribe,
    updateDoc,
} from "firebase/firestore";

import { db } from "../config/firebaseConfig";

// Define item status
export type ItemStatus = "Lost" | "Found";

// Interface for input data
export interface ItemInput {
  title: string;
  location: string;
  contact: string;
  status: ItemStatus;
}

// Interface for stored items
export interface LostFoundItem extends ItemInput {
  id: string;
  createdAt?: any;
}

// Collection name
const COLLECTION_NAME = "lost_items";

// Collection reference
const itemsCollection = collection(db, COLLECTION_NAME);

export const addItem = async ({
  title,
  location,
  contact,
  status,
}: ItemInput): Promise<string> => {

  const docRef = await addDoc(itemsCollection, {
    title: title.trim(),
    location: location.trim(),
    contact: contact.trim(),
    status: status || "Lost",
    createdAt: serverTimestamp(),
  });

  return docRef.id;
};

export const subscribeToItems = (
  onData: (items: LostFoundItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe => {

  const q = query(
    itemsCollection,
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: LostFoundItem[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as LostFoundItem[];

      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
};

export const updateItem = async (
  id: string,
  { title, location, contact, status }: ItemInput
): Promise<void> => {

  const itemDocRef = doc(db, COLLECTION_NAME, id);

  await updateDoc(itemDocRef, {
    title: title.trim(),
    location: location.trim(),
    contact: contact.trim(),
    status,
  });
};

export const toggleItemStatus = async (
  id: string,
  currentStatus: ItemStatus
): Promise<void> => {

  const itemDocRef = doc(db, COLLECTION_NAME, id);

  const nextStatus: ItemStatus =
    currentStatus === "Lost" ? "Found" : "Lost";

  await updateDoc(itemDocRef, {
    status: nextStatus,
  });
};

export const deleteItem = async (
  id: string
): Promise<void> => {

  const itemDocRef = doc(db, COLLECTION_NAME, id);

  await deleteDoc(itemDocRef);
};

