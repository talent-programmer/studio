
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { AppUser } from '@/lib/types';
import { Logo } from '@/components/icons/logo';

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const fetchUserWithRetry = async (uid: string, retries = 3, delay = 500): Promise<AppUser | null> => {
    for (let i = 0; i < retries; i++) {
        try {
            const userDocRef = doc(db!, 'users', uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                return userDoc.data() as AppUser;
            }
        } catch (error) {
            console.error(`Attempt ${i + 1} to fetch user failed:`, error);
        }
        await new Promise(res => setTimeout(res, delay * (i + 1)));
    }
    return null;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !db) {
        console.error("Firebase not initialized, AuthProvider cannot function.");
        setLoading(false);
        return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        const appUser = await fetchUserWithRetry(fbUser.uid);
        if (appUser) {
          setUser(appUser);
        } else {
          // This case might happen if user exists in Auth but not Firestore
          console.error(`Could not fetch user document for uid: ${fbUser.uid}`);
          setUser(null); 
        }
      } else {
        setFirebaseUser(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading }}>
      {loading ? (
         <div className="flex min-h-screen items-center justify-center">
            <Logo className="size-16 animate-spin text-primary" />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
