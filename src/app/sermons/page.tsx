
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { sermonData } from '@/lib/data';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Youtube } from 'lucide-react';
import Image from 'next/image';

export default function SermonsPage() {
  return (
    <div>
      <PageHeader
        title="Sermons"
        description="Watch and listen to recent messages from our services."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sermonData.map((sermon) => (
          <Card key={sermon.id} className="flex flex-col">
            <CardHeader>
              <div className="relative aspect-video mb-4">
                 <Image 
                    src={sermon.thumbnailUrl} 
                    alt={sermon.title} 
                    layout="fill" 
                    objectFit="cover" 
                    className="rounded-t-lg"
                    data-ai-hint="church sermon"
                />
              </div>
              <CardTitle>{sermon.title}</CardTitle>
              <CardDescription>
                {sermon.speaker} | {new Date(sermon.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">{sermon.description}</p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={sermon.videoUrl} target="_blank">
                  <Youtube className="mr-2" />
                  Watch Sermon
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
