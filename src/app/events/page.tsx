
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Calendar, Clock, MapPin } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ChurchEvent } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = React.useState<ChurchEvent[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user?.churchId || !db) {
        setIsLoading(false);
        return;
    }

    const eventsRef = collection(db, "events");
    const q = query(eventsRef, where("churchId", "==", user.churchId), orderBy("date", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChurchEvent[];
        setEvents(eventsData);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching events:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div>
      <PageHeader
        title="Church Events"
        description="Find out what's happening in our community."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="flex flex-col">
                    <CardHeader className="p-0">
                        <Skeleton className="aspect-video w-full rounded-t-lg" />
                    </CardHeader>
                    <CardContent className="flex-1 pt-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-1/2" />
                           <Skeleton className="h-4 w-1/2" />
                           <Skeleton className="h-4 w-1/2" />
                        </div>
                        <Skeleton className="h-4 w-full mt-4" />
                        <Skeleton className="h-4 w-full mt-2" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-28" />
                    </CardFooter>
                </Card>
            ))
        ) : events.length > 0 ? (
            events.map((event) => (
            <Card key={event.id} className="flex flex-col">
                <CardHeader className="p-0">
                {event.imageUrl ? (
                    <div className="relative aspect-video">
                        <Image 
                            src={event.imageUrl} 
                            alt={event.title} 
                            fill
                            className="object-cover rounded-t-lg"
                            data-ai-hint="church event"
                        />
                    </div>
                ) : (
                  <div className="relative aspect-video bg-secondary rounded-t-lg flex items-center justify-center">
                    <Calendar className="size-16 text-muted-foreground" />
                  </div>
                )}
                </CardHeader>
                <CardContent className="flex-1 pt-6">
                    <CardTitle className="mb-2">{event.title}</CardTitle>
                    <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <Calendar className="size-4" />
                            <span>{format(new Date(event.date), 'MMMM do, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="size-4" />
                            <span>{event.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="size-4" />
                            <span>{event.location}</span>
                        </div>
                    </div>
                <CardDescription className="mt-4 line-clamp-3">{event.description}</CardDescription>
                </CardContent>
                <CardFooter>
                <Button asChild>
                    <Link href={`/events/${event.id}`}>
                    Learn More
                    </Link>
                </Button>
                </CardFooter>
            </Card>
            ))
        ) : (
            <div className="md:col-span-2 lg:col-span-3">
                <Card className="h-64 flex items-center justify-center">
                    <p className="text-muted-foreground">No events found.</p>
                </Card>
            </div>
        )}
      </div>
    </div>
  );
}
