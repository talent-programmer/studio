
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/icons/logo';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.push('/auth/login');
    } else if (!user.isSuperAdmin) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Logo className="size-16 animate-spin text-primary" />
      </div>
    );
  }

  if (user?.isSuperAdmin) {
    return <>{children}</>;
  }

  return null;
}
