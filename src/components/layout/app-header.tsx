
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from './user-nav';
import { usePathname } from 'next/navigation';

const pathToTitle: { [key: string]: string | ((pathname: string) => string) } = {
    '/dashboard': 'Dashboard',
    '/calendar': 'Activity Calendar',
    '/events': 'Events',
    '/sermons': 'Sermons',
    '/volunteer': 'Volunteer',
    '/giving': 'Online Giving',
    '/chat': 'Community Chat',
    '/profile': 'Profile & Settings',
    '/sundayschool': 'Sunday School',
    '/bible-storyteller': 'Bible Storyteller',
    '/admin/dashboard': 'Admin Analytics',
    '/admin/members': 'Member Directory',
    '/admin/subgroups': 'Subgroup Management',
    '/admin/announcements': 'Announcement Management',
    '/admin/events': 'Event Management',
    '/admin/volunteer': 'Volunteer Management',
    '/admin/reports/offerings': 'Offering Reports',
    '/admin/reports/attendance': 'Attendance Reports',
    '/admin/attendance': 'Record Attendance',
    '/admin/teaching-material': 'AI Teaching Material Generator',
    '/admin/settings': 'Application Settings',
    '/admin/pricing': 'Subscription',
    '/admin/sundayschool': 'Sunday School Editor',
    '/terms': 'Terms of Use',
    '/privacy-policy': 'Privacy Policy',
};

const getTitle = (pathname: string): string => {
    // Dynamic path for event details
    if (pathname.startsWith('/events/')) {
        return 'Event Details';
    }

    const titleOrFn = pathToTitle[pathname];
    if (typeof titleOrFn === 'function') {
        return titleOrFn(pathname);
    }
    return titleOrFn || 'Faith Unite';
}


export function AppHeader() {
    const pathname = usePathname();
    const title = getTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-8">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex-1">
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <UserNav />
      </div>
    </header>
  );
}
