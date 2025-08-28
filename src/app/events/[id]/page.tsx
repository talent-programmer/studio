
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ChurchEvent } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = React.useState<ChurchEvent | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!params.id || !db) {
        setIsLoading(false);
        setError("Invalid event ID or database connection.");
        return;
    }
    
    const fetchEvent = async () => {
        try {
            const eventRef = doc(db, 'events', params.id);
            const eventSnap = await getDoc(eventRef);

            if (eventSnap.exists()) {
                setEvent({ id: eventSnap.id, ...eventSnap.data() } as ChurchEvent);
            } else {
                setError("Event not found.");
            }
        } catch (err) {
            console.error("Error fetching event:", err);
            setError("Failed to load event details.");
        } finally {
            setIsLoading(false);
        }
    };

    fetchEvent();
  }, [params.id]);


  if (isLoading) {
    return (
        <div>
            <PageHeader
                title="Event Details"
                description="Loading event information..."
            >
                 <Button variant="outline" asChild>
                    <Link href="/events">
                        <ArrowLeft className="mr-2 size-4" />
                        Back to All Events
                    </Link>
                </Button>
            </PageHeader>
            <Card className="max-w-4xl mx-auto">
                <Skeleton className="aspect-video w-full rounded-t-lg" />
                <CardContent className="pt-6">
                    <Skeleton className="h-8 w-3/4 mb-4" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (error) {
    notFound();
  }

  if (!event) {
    return null;
  }

  return (
    <div>
      <PageHeader
        title="Event Details"
        description="Here is more information about the event."
      >
        <Button variant="outline" asChild>
            <Link href="/events">
                <ArrowLeft className="mr-2 size-4" />
                Back to All Events
            </Link>
        </Button>
      </PageHeader>
      <Card className="max-w-4xl mx-auto">
        {event.imageUrl && (
            <CardHeader className="p-0">
                <div className="relative aspect-video">
                    <Image 
                        src={event.imageUrl} 
                        alt={event.title} 
                        fill
                        className="object-cover rounded-t-lg"
                        data-ai-hint="church event"
                    />
                </div>
            </CardHeader>
        )}
        <CardContent className="pt-6">
            <CardTitle className="text-3xl mb-4">{event.title}</CardTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-muted-foreground">
                 <div className="flex items-center gap-2">
                    <Calendar className="size-5 text-primary" />
                    <div>
                        <div className="font-semibold">Date</div>
                        <div className="text-sm">{format(new Date(event.date), 'EEEE, MMMM do, yyyy')}</div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="size-5 text-primary" />
                     <div>
                        <div className="font-semibold">Time</div>
                        <div className="text-sm">{event.time}</div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="size-5 text-primary" />
                     <div>
                        <div className="font-semibold">Location</div>
                        <div className="text-sm">{event.location}</div>
                    </div>
                </div>
            </div>
            <div className="prose max-w-none dark:prose-invert">
                <p>{event.description}</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}

    
