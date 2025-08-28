
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, HandHeart, Megaphone, Calendar as CalendarIcon, DollarSign, Users, Download } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import type { Announcement, ChurchEvent, Offering } from '@/lib/types';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [upcomingActivities, setUpcomingActivities] = React.useState<ChurchEvent[]>([]);
  const [volunteerOpps, setVolunteerOpps] = React.useState<ChurchEvent[]>([]);
  const [offerings, setOfferings] = React.useState<Offering[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  React.useEffect(() => {
    if (!user?.churchId || !db) {
        setIsLoading(false);
        return;
    };
    
    setIsLoading(true);
    let unsubscribes: (() => void)[] = [];
    
    const collectionsToFetch = [
        { name: 'announcements', setter: setAnnouncements, lim: 3, order: 'desc' as const, filters: [] },
        { name: 'events', setter: setUpcomingActivities, filters: [where("category", "!=", "Volunteer")], lim: 3, order: 'asc' as const },
        { name: 'events', setter: setVolunteerOpps, filters: [where("category", "==", "Volunteer")], lim: 2, order: 'asc' as const },
        { name: 'offerings', setter: setOfferings, filters: [where("email", "==", user.email)], order: 'desc' as const }
    ];

    const fetchData = () => {
        const allUnsubscribes = collectionsToFetch.map(c => {
            const collRef = collection(db, c.name);
            const q = query(
                collRef, 
                where("churchId", "==", user.churchId!), 
                ...c.filters,
                orderBy('date', c.order),
                ...(c.lim ? [limit(c.lim)] : [])
            );
            return onSnapshot(q, (snapshot) => {
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
                c.setter(data);
            }, (error) => {
                console.error(`Error fetching ${c.name}: `, error);
            });
        });
        unsubscribes = allUnsubscribes;
        setIsLoading(false);
    };

    fetchData();

    return () => unsubscribes.forEach(unsub => unsub());

  }, [user]);

  const memberContributionsThisMonth = offerings
    .filter(o => {
        const offeringDate = new Date(o.date);
        return offeringDate.getUTCMonth() === currentMonth && offeringDate.getUTCFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + o.amount, 0);

  const memberContributionsThisYear = offerings
    .filter(o => {
        const offeringDate = new Date(o.date);
        return offeringDate.getUTCFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + o.amount, 0);


  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div>
      <PageHeader
        title={`Welcome Back, ${user?.displayName?.split(' ')[0] || 'Member'}!`}
        description="Here's a summary of what's happening at your church."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="size-5 text-primary" />
                <CardTitle>Upcoming Activities</CardTitle>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/calendar">
                  View All <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                </div>
            ) : upcomingActivities.length > 0 ? (
                <ul className="space-y-4">
                {upcomingActivities.map((activity) => (
                    <li key={activity.id} className="flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <span className="font-semibold">{activity.title}</span>
                        <span className="text-sm text-muted-foreground">{format(new Date(activity.date), 'PPP')} at {activity.time}</span>
                    </div>
                    <Badge variant={activity.category === 'Service' ? 'default' : 'secondary'}>{activity.category}</Badge>
                    </li>
                ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming activities scheduled.</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Giving (This Month)</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    {isLoading ? <Skeleton className="h-7 w-24" /> : <div className="text-2xl font-bold">{formatCurrency(memberContributionsThisMonth)}</div>}
                    <p className="text-xs text-muted-foreground">Thank you for your generosity!</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Giving (This Year)</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                             {isLoading ? <Skeleton className="h-7 w-28" /> : <div className="text-2xl font-bold">{formatCurrency(memberContributionsThisYear)}</div> }
                            <p className="text-xs text-muted-foreground">Total contributions in {currentYear}</p>
                        </div>
                        <Button variant="outline" size="icon">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {user?.subgroup && (
            <Card className="lg:col-span-3">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Users className="size-5 text-primary" />
                        <CardTitle>{user.subgroup} Update</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-sm">
                    Don't forget our planning meeting for the upcoming Food Drive this Tuesday at 7 PM in the fellowship hall. Your input is valuable!
                    </div>
                    <Button className="mt-4" asChild>
                        <Link href="/volunteer">
                            View Group Details
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        )}
        
        <Card className="lg:col-span-3">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Megaphone className="size-5 text-primary" />
                    <CardTitle>Announcements</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
                {isLoading ? (
                    Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)
                ) : announcements.length > 0 ? (
                    announcements.map((announcement) => (
                        <div key={announcement.id} className="p-4 bg-secondary/50 rounded-lg">
                            <h3 className="font-semibold text-base mb-1">{announcement.title}</h3>
                            <p className="text-sm text-secondary-foreground line-clamp-3">{announcement.content}</p>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4 md:col-span-3">No announcements at this time.</p>
                )}
            </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <HandHeart className="size-5 text-primary" />
                    <CardTitle>Volunteer Needs</CardTitle>
                </div>
                 <CardDescription>
                    Opportunities to serve in our community.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                     <div className="space-y-4">
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-12 w-full rounded-md" />
                    </div>
                ) : volunteerOpps.length > 0 ? (
                    <ul className="space-y-4">
                        {volunteerOpps.map((opportunity) => (
                            <li key={opportunity.id} className="flex items-center justify-between gap-4 p-2 rounded-md hover:bg-secondary/50">
                                <div>
                                    <div className="font-semibold">{opportunity.title}</div>
                                    <div className="text-sm text-muted-foreground">{opportunity.description}</div>
                                </div>
                                <Button asChild>
                                    <Link href="/volunteer">
                                        Sign Up
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No volunteer opportunities currently available.</p>
                )}
            </CardContent>
        </Card>

      </div>
    </div>
  );
}
