
import { PageHeader } from '@/components/page-header';
import { events } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const event = events.find((e) => e.id === params.id);

  if (!event) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title="Event Details"
        description="Here is more information about the event."
      >
        <Button variant="outline" asChild>
            <Link href="/events">
                <ArrowLeft className="mr-2" />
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
