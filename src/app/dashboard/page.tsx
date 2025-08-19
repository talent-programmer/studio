import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { upcomingActivities, announcements, volunteerOpportunities } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ArrowRight, HandHeart, Megaphone, Calendar as CalendarIcon } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Welcome Back!"
        description="Here's a summary of what's happening at Faith Unite."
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
            <ul className="space-y-4">
              {upcomingActivities.slice(0, 3).map((activity) => (
                <li key={activity.id} className="flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-semibold">{activity.title}</span>
                    <span className="text-sm text-muted-foreground">{activity.date} at {activity.time}</span>
                  </div>
                  <Badge variant={activity.category === 'Service' ? 'default' : 'secondary'}>{activity.category}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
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
            <ul className="space-y-4">
                {volunteerOpportunities.slice(0, 2).map((opportunity) => (
                    <li key={opportunity.id}>
                        <div className="font-semibold">{opportunity.title}</div>
                        <div className="text-sm text-muted-foreground">{opportunity.description}</div>
                        <div className="text-sm font-medium mt-1">
                            {opportunity.volunteersSignedUp} / {opportunity.volunteersNeeded} filled
                        </div>
                    </li>
                ))}
            </ul>
             <Button className="w-full mt-4" asChild>
              <Link href="/volunteer">
                See All Opportunities
              </Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Megaphone className="size-5 text-primary" />
                    <CardTitle>Announcements</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
                {announcements.map((announcement) => (
                    <div key={announcement.id} className="p-4 bg-secondary/50 rounded-lg">
                        <h3 className="font-semibold text-base mb-1">{announcement.title}</h3>
                        <p className="text-sm text-secondary-foreground">{announcement.content}</p>
                    </div>
                ))}
            </CardContent>
        </Card>

      </div>
    </div>
  );
}
