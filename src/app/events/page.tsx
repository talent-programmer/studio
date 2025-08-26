
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { events } from '@/lib/data';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Calendar, Clock, MapPin } from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';

export default function EventsPage() {
  return (
    <div>
      <PageHeader
        title="Church Events"
        description="Find out what's happening in our community."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <Card key={event.id} className="flex flex-col">
            <CardHeader className="p-0">
               {event.imageUrl && (
                <div className="relative aspect-video">
                    <Image 
                        src={event.imageUrl} 
                        alt={event.title} 
                        fill
                        className="object-cover rounded-t-lg"
                        data-ai-hint="church event"
                    />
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
        ))}
      </div>
    </div>
  );
}
