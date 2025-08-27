
'use client';

import React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/icons/logo';

// To add an admin, simply add their email to this list.
const adminEmails = ['admin@example.com'];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isAuthorized, setIsAuthorized] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    if (!auth) {
      router.push('/auth/login');
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        // No user logged in, redirect to login
        router.push('/auth/login');
      } else if (currentUser.email && adminEmails.includes(currentUser.email)) {
        // User is an admin
        setUser(currentUser);
        setIsAuthorized(true);
        setLoading(false);
      } else {
        // User is logged in but not an admin, redirect to dashboard
        router.push('/dashboard');
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Logo className="size-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthorized) {
    // This will be shown briefly during the redirect initiated from the effect
    return null; 
  }

  return <>{children}</>;
}
