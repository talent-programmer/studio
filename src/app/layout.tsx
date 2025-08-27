
'use client';

import type { Metadata } from 'next';
import './globals.css';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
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
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // If firebase is not configured, stop loading and treat as logged out
      setLoading(false);
    }
  }, []);

  const isAuthPage = pathname.startsWith('/auth');
  const isAdminPage = pathname.startsWith('/admin');

  const renderLoading = () => (
    <div className="flex min-h-screen items-center justify-center">
      <Logo className="size-16 animate-spin text-primary" />
    </div>
  );

  const renderAppShell = (content: React.ReactNode) => (
      <SidebarProvider>
          <div className="flex min-h-screen">
              <Sidebar>
                  <AppSidebar />
              </Sidebar>
              <div className="flex flex-col flex-1">
                  <AppHeader />
                  <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8">
                      {content}
                  </main>
                  <AppFooter />
              </div>
          </div>
          <Toaster />
      </SidebarProvider>
  );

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
        {loading ? (
          renderLoading()
        ) : user && !isAuthPage ? (
          renderAppShell(children)
        ) : (
          <>
            {children}
            <Toaster />
          </>
        )}
      </body>
    </html>
  );
}
