'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { upcomingActivities } from '@/lib/data';
import type { Activity } from '@/lib/types';
import { addDays, format, isSameDay } from 'date-fns';

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  const today = new Date();
  const activities = [
      ...upcomingActivities,
      {
        id: '4',
        title: 'Community Food Drive',
        date: format(addDays(today, 5), 'yyyy-MM-dd'),
        time: '9:00 AM - 1:00 PM',
        description: 'Help sort and distribute food to those in need.',
        volunteersNeeded: 10,
        volunteersSignedUp: 5,
        category: 'Event',
      },
      {
        id: '5',
        title: 'Bible Study',
        date: format(addDays(today, 2), 'yyyy-MM-dd'),
        time: '7:00 PM',
        description: 'Deep dive into the book of Romans.',
        volunteersNeeded: 0,
        volunteersSignedUp: 0,
        category: 'Event',
      },
  ];

  const selectedDayActivities = React.useMemo(() => {
    if (!date) return [];
    return activities.filter((activity) => isSameDay(new Date(activity.date), date));
  }, [date, activities]);
  
  const activityDates = React.useMemo(() => activities.map(activity => new Date(activity.date)), [activities]);

  return (
    <div>
      <PageHeader
        title="Activity Calendar"
        description="View all upcoming church events, meetings, and volunteer opportunities."
      />
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
            <Card>
                <CardContent className="p-0">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="w-full"
                        modifiers={{
                            events: activityDates
                        }}
                        modifiersClassNames={{
                            events: "bg-primary/20 text-primary-foreground rounded-full"
                        }}
                    />
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle>
                        {date ? format(date, 'MMMM do, yyyy') : 'Select a date'}
                    </CardTitle>
                    <CardDescription>Events scheduled for this day.</CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedDayActivities.length > 0 ? (
                        <ul className="space-y-4">
                            {selectedDayActivities.map((activity: Activity) => (
                                <li key={activity.id} className="p-4 bg-secondary/50 rounded-lg">
                                    <h3 className="font-semibold text-base mb-1 flex justify-between items-center">
                                        {activity.title}
                                        <Badge variant={activity.category === 'Service' ? 'default' : 'secondary'}>{activity.category}</Badge>
                                    </h3>
                                    <p className="text-sm text-muted-foreground">{activity.time}</p>
                                    <p className="text-sm mt-2">{activity.description}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">No activities scheduled for this day.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
