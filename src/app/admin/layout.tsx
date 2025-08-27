
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/icons/logo';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    // Wait until loading is finished before making any decisions
    if (loading) {
      return;
    }

    // If there's no user, or the user is not an admin, redirect.
    if (!user) {
      router.push('/auth/login');
    } else if (!user.isAdmin) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  // While authentication is in progress, show a loading spinner.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Logo className="size-16 animate-spin text-primary" />
      </div>
    );
  }

  // If the user is an admin, show the admin content.
  // Otherwise, render nothing while the redirect happens.
  if (user?.isAdmin) {
    return <>{children}</>;
  }

  return null; 
}
