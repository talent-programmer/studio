
'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarOverlay,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons/logo';
import {
  BarChart2,
  BookOpen,
  Calendar,
  DollarSign,
  HandHeart,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
  Video,
  UserSquare,
  BookMarked,
  Sparkles,
  Megaphone,
  PartyPopper,
  ShieldCheck,
} from 'lucide-react';
import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useSidebar } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

const memberRoutes = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/calendar', label: 'Activity Calendar', icon: Calendar },
  { href: '/events', label: 'Events', icon: PartyPopper },
  { href: '/sermons', label: 'Sermons', icon: Video },
  { href: '/sundayschool', label: 'Sunday School', icon: BookMarked },
  { href: '/bible-storyteller', label: 'Bible Storyteller', icon: Sparkles },
  { href: '/volunteer', label: 'Volunteer', icon: HandHeart },
  { href: '/giving', label: 'Online Giving', icon: DollarSign },
  { href: '/chat', label: 'Community Chat', icon: MessageSquare },
];

const adminRoutes = [
  { href: '/admin/dashboard', label: 'Analytics', icon: LayoutDashboard },
  { href: '/admin/members', label: 'Member Directory', icon: Users },
  { href: '/admin/subgroups', label: 'Subgroups', icon: UserSquare },
  { href: '/admin/events', label: 'Event Management', icon: PartyPopper },
  { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/admin/volunteer', label: 'Volunteer Management', icon: HandHeart },
  { href: '/admin/reports/offerings', label: 'Offering Reports', icon: BarChart2 },
  { href: '/admin/reports/attendance', label: 'Attendance Reports', icon: Users },
  { href: '/admin/attendance', label: 'Record Attendance', icon: Users },
  { href: '/admin/sundayschool', label: 'Sunday School Editor', icon: BookMarked },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/pricing', label: 'Subscription', icon: DollarSign },
];

const aiRoutes = [
  { href: '/admin/teaching-material', label: 'Teaching Material AI', icon: BookOpen },
];

const superAdminRoutes = [
    { href: '/superadmin', label: 'Super Admin', icon: ShieldCheck },
]


export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { setIsOpen } = useSidebar();
  const router = useRouter();
  const { toast } = useToast();


  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname, setIsOpen])

  const isActive = (href: string) => {
    return pathname === href;
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: 'Logout Failed',
        description: 'An error occurred while logging out. Please try again.',
        variant: 'destructive',
      });
    }
  }
  
  const isAdmin = user?.isAdmin;
  const isSuperAdmin = user?.isSuperAdmin;

  return (
    <>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="size-8 text-sidebar-primary" />
            <span className="text-lg font-semibold">{user?.churchName || 'Faith Unite'}</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {memberRoutes.map((route) => (
              <SidebarMenuItem key={route.href}>
                <Link href={route.href} passHref>
                  <SidebarMenuButton isActive={isActive(route.href)}>
                    <route.icon className="size-4" />
                    <span>{route.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>

          {isAdmin && (
            <>
              <SidebarSeparator />
              <div className="px-2 text-sm font-medium text-sidebar-foreground/70">Admin</div>
              <SidebarMenu>
                {adminRoutes.map((route) => (
                  <SidebarMenuItem key={route.href}>
                    <Link href={route.href} passHref>
                      <SidebarMenuButton isActive={isActive(route.href)}>
                        <route.icon className="size-4" />
                        <span>{route.label}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
              
              <SidebarSeparator />
              <div className="px-2 text-sm font-medium text-sidebar-foreground/70">AI Tools</div>
              <SidebarMenu>
                  {aiRoutes.map((route) => (
                      <SidebarMenuItem key={route.href}>
                          <Link href={route.href} passHref>
                              <SidebarMenuButton isActive={isActive(route.href)}>
                                  <route.icon className="size-4" />
                                  <span>{route.label}</span>
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </>
          )}

          {isSuperAdmin && (
             <>
              <SidebarSeparator />
                <div className="px-2 text-sm font-medium text-sidebar-foreground/70">Platform</div>
                 <SidebarMenu>
                  {superAdminRoutes.map((route) => (
                      <SidebarMenuItem key={route.href}>
                          <Link href={route.href} passHref>
                              <SidebarMenuButton isActive={isActive(route.href)}>
                                  <route.icon className="size-4" />
                                  <span>{route.label}</span>
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                  ))}
              </SidebarMenu>
             </>
          )}

        </SidebarContent>
         <SidebarFooter>
            <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleLogout}>
                <LogOut className="size-4" />
                <span>Log out</span>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarOverlay />
    </>
  );
}
