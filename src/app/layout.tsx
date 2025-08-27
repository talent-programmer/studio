
'use client';

import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { AppHeader } from '@/components/layout/app-header';
import { AppFooter } from '@/components/layout/app-footer';
import { cn } from '@/lib/utils';
import React from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/hooks/use-auth';

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith('/auth') || pathname.startsWith('/pricing');

  if (loading) {
    // AuthProvider already shows a loading spinner
    return null; 
  }

  return (
    <>
      {"user" && !isAuthPage ? (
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
    </>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
        <AuthProvider>
          <AppLayout>{children}</AppLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
