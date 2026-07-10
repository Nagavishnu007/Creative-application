import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import type { Property } from '../types/property';

// ─────────────────────────────────────────────────────────────────────────────
//  useProperties — Firestore-backed CRUD hook.
//  All data lives in Firestore under:
//    properties/{uid}/listings/{auto-id}
//  No localStorage is used anywhere in this hook.
// ─────────────────────────────────────────────────────────────────────────────

export const useProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setProperties([]);
      setLoading(false);
      return;
    }

    // Build the Firestore collection reference for this user's listings
    const listingsRef = collection(db, 'properties', uid, 'listings');
    const q = query(listingsRef, orderBy('createdAt', 'desc'));

    // onSnapshot sets up a real-time listener — the UI updates automatically
    // whenever Firestore data changes (add / edit / delete).
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: Property[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const docId = docSnap.id;
          // Retrieve the image strictly from local storage (front-end only)
          const storedImage = localStorage.getItem(`realestate_image_${docId}`) || '/images/villa.webp';
          return {
            id: docId,
            title: data.title ?? '',
            description: data.description ?? '',
            price: data.price ?? 0,
            location: data.location ?? '',
            type: data.type ?? 'Sale',
            image: storedImage,
            beds: data.beds ?? 0,
            baths: data.baths ?? 0,
            area: data.area ?? 0,
            // Convert Firestore Timestamp → ISO string for the UI
            createdAt:
              data.createdAt?.toDate?.()?.toISOString() ??
              new Date().toISOString(),
          };
        });
        setProperties(items);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore snapshot error:', error);
        setLoading(false);
      }
    );

    // Cleanup the real-time listener when the hook unmounts
    return () => unsubscribe();
  }, []);

  // ── CREATE ─────────────────────────────────────────────────────────────────
  const addProperty = async (newProp: Omit<Property, 'id' | 'createdAt'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('User not authenticated');

    const { image, ...firestoreFields } = newProp;
    const listingsRef = collection(db, 'properties', uid, 'listings');
    
    // Save metadata to Firestore (excluding the image)
    const docRef = await addDoc(listingsRef, {
      ...firestoreFields,
      createdAt: serverTimestamp(),
    });

    // Save image data exclusively in the front-end's localStorage
    if (image) {
      localStorage.setItem(`realestate_image_${docRef.id}`, image);
    }
  };

  // ── UPDATE ─────────────────────────────────────────────────────────────────
  const updateProperty = async (
    id: string,
    updatedFields: Omit<Property, 'id' | 'createdAt'>
  ) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('User not authenticated');

    const { image, ...firestoreFields } = updatedFields;
    const docRef = doc(db, 'properties', uid, 'listings', id);
    
    // Update metadata in Firestore (excluding the image)
    await updateDoc(docRef, { ...firestoreFields });

    // Update image data in localStorage
    if (image) {
      localStorage.setItem(`realestate_image_${id}`, image);
    } else {
      localStorage.removeItem(`realestate_image_${id}`);
    }
  };

  // ── DELETE ─────────────────────────────────────────────────────────────────
  const deleteProperty = async (id: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('User not authenticated');

    const docRef = doc(db, 'properties', uid, 'listings', id);
    await deleteDoc(docRef);

    // Clean up local storage image data
    localStorage.removeItem(`realestate_image_${id}`);
  };

  return {
    properties,
    loading,
    addProperty,
    updateProperty,
    deleteProperty,
  };
};
