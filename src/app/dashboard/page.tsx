
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { upcomingActivities, announcements, volunteerOpportunities, offeringData, members } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ArrowRight, HandHeart, Megaphone, Calendar as CalendarIcon, DollarSign, Users, Download } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const memberName = "John Doe"; // In a real app, this would come from auth state
  
  const member = members.find(m => m.name === memberName);
  
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const memberContributionsThisMonth = offeringData
    .filter(o => {
        if (o.name !== memberName) return false;
        const offeringDate = new Date(o.date);
        return offeringDate.getMonth() === currentMonth && offeringDate.getFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + o.amount, 0);

  const memberContributionsThisYear = offeringData
    .filter(o => {
        if (o.name !== memberName) return false;
        const offeringDate = new Date(o.date);
        return offeringDate.getFullYear() === currentYear;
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
        title="Welcome Back, John!"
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

        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Giving (This Month)</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(memberContributionsThisMonth)}</div>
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
                            <div className="text-2xl font-bold">{formatCurrency(memberContributionsThisYear)}</div>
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
        
        {member?.subgroup && (
            <Card className="lg:col-span-3">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Users className="size-5 text-primary" />
                        <CardTitle>{member.subgroup} Update</CardTitle>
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
                {announcements.map((announcement) => (
                    <div key={announcement.id} className="p-4 bg-secondary/50 rounded-lg">
                        <h3 className="font-semibold text-base mb-1">{announcement.title}</h3>
                        <p className="text-sm text-secondary-foreground">{announcement.content}</p>
                    </div>
                ))}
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
                <ul className="space-y-4">
                    {volunteerOpportunities.slice(0, 2).map((opportunity) => (
                        <li key={opportunity.id} className="flex items-center justify-between gap-4">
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
            </CardContent>
        </Card>

      </div>
    </div>
  );
}
