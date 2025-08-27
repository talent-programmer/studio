
'use client';

import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { AppHeader } from '@/components/layout/app-header';
import { AppFooter } from '@/components/layout/app-footer';
import { cn } from '@/lib/utils';
import React from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/icons/logo';

// export const metadata: Metadata = {
//   title: 'Faith Unite',
//   description: 'A unified platform for church management.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const pathname = usePathname();

  React.useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isAuthPage = pathname.startsWith('/auth') || pathname.startsWith('/pricing');
  
  if (loading) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={cn('font-body antialiased')}>
                <div className="flex min-h-screen items-center justify-center">
                    <Logo className="size-16 animate-spin text-primary" />
                </div>
            </body>
        </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
       <head>
        <title>Faith Unite</title>
        <meta name="description" content="A unified platform for church management." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('font-body antialiased')}>
        {user && !isAuthPage ? (
            <SidebarProvider>
                <div className="relative min-h-screen">
                    <AppSidebar />
                    <div className="md:pl-64">
                        <AppHeader />
                        <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8">
                            {children}
                        </main>
                        <AppFooter />
                    </div>
                </div>
            </SidebarProvider>
        ) : (
          children
        )}
        <Toaster />
      </body>
    </html>
  );
}
