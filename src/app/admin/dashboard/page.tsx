
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';
import { monthlyGivingChartData, attendanceChartData, members, memberGrowthChartData } from '@/lib/data';
import { TrendingUp, Users, HandHeart, UserCheck, Cake, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { format, parseISO, subDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const givingChartConfig = {
  total: {
    label: "Total Giving",
    color: "hsl(var(--chart-1))",
  },
};

const attendanceChartConfig = {
    Men: { label: 'Men', color: 'hsl(var(--chart-1))' },
    Women: { label: 'Women', color: 'hsl(var(--chart-2))' },
    Youth: { label: 'Youth', color: 'hsl(var(--chart-3))' },
    Children: { label: 'Children', color: 'hsl(var(--chart-4))' },
}

const memberGrowthChartConfig = {
    newMembers: {
        label: "New Members",
        color: "hsl(var(--chart-2))",
    }
}

type TimeRange = 'monthly' | 'yearly';
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function AdminDashboardPage() {
  const [timeRange, setTimeRange] = React.useState<TimeRange>('yearly');
  const [selectedMonth, setSelectedMonth] = React.useState<string>(months[new Date().getMonth()]);


  const getUpcomingBirthdays = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return members
      .map(member => ({
        ...member,
        birthdayDate: parseISO(member.birthday),
      }))
      .map(member => {
        const birthdayThisYear = new Date(
          today.getFullYear(),
          member.birthdayDate.getMonth(),
          member.birthdayDate.getDate()
        );
        if (birthdayThisYear < today) {
          birthdayThisYear.setFullYear(today.getFullYear() + 1);
        }
        return {
          ...member,
          daysUntilBirthday: Math.round((birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
        };
      })
      .filter(member => member.daysUntilBirthday <= 30)
      .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday)
      .slice(0, 5);
  };

  const upcomingBirthdays = getUpcomingBirthdays();

  const isYearly = timeRange === 'yearly';

  return (
    <div>
      <PageHeader
        title="Admin Analytics"
        description="Insights into community engagement and generosity."
      >
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg bg-secondary p-1">
                <Button onClick={() => setTimeRange('monthly')} variant={timeRange === 'monthly' ? 'default' : 'ghost'} size="sm" className="w-full">Monthly</Button>
                <Button onClick={() => setTimeRange('yearly')} variant={timeRange === 'yearly' ? 'default' : 'ghost'} size="sm" className="w-full">Yearly</Button>
            </div>
            {timeRange === 'monthly' && (
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                        {months.map(month => (
                            <SelectItem key={month} value={month}>{month}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </div>
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Giving</CardTitle>
                <HandHeart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{isYearly ? '$52,345' : '$4,250'}</div>
                <p className="text-xs text-muted-foreground">{isYearly ? '+12.5% from last year' : `in ${selectedMonth}`}</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Attendance</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{isYearly ? '168' : '175'}</div>
                <p className="text-xs text-muted-foreground">{isYearly ? '+1.8% from last year' : `in ${selectedMonth}`}</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New Members</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{isYearly ? '+63' : '+12'}</div>
                <p className="text-xs text-muted-foreground">{isYearly ? 'In the last year' : `in ${selectedMonth}`}</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Engagement</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">High</div>
                <p className="text-xs text-muted-foreground">Based on recent activity</p>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Giving</CardTitle>
            <CardDescription>{isYearly ? 'January - December 2024' : `${selectedMonth} 2024`}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={givingChartConfig} className="h-[300px] w-full">
              <BarChart accessibilityLayer data={monthlyGivingChartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="total" fill="var(--color-total)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Cake className="size-5 text-primary" />
                    Upcoming Birthdays
                </CardTitle>
                <CardDescription>Members with birthdays in the next 30 days.</CardDescription>
            </CardHeader>
            <CardContent>
                {upcomingBirthdays.length > 0 ? (
                <ul className="space-y-4">
                    {upcomingBirthdays.map(member => (
                        <li key={member.id} className="flex items-center gap-4">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <div className="font-medium">{member.name}</div>
                                <div className="text-sm text-muted-foreground">
                                    {format(member.birthdayDate, 'MMMM do')}
                                </div>
                            </div>
                            <div className="text-sm text-muted-foreground">in {member.daysUntilBirthday} days</div>
                        </li>
                    ))}
                </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No upcoming birthdays in the next 30 days.</p>
                )}
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Weekly Attendance Demographics</CardTitle>
            <CardDescription>{isYearly ? 'Yearly Overview' : `${selectedMonth} Overview`}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={attendanceChartConfig} className="h-[300px] w-full">
                <LineChart data={attendanceChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})} />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="Men" stroke="var(--color-Men)" />
                    <Line type="monotone" dataKey="Women" stroke="var(--color-Women)" />
                    <Line type="monotone" dataKey="Youth" stroke="var(--color-Youth)" />
                    <Line type="monotone" dataKey="Children" stroke="var(--color-Children)" />
                </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <UserPlus className="size-5 text-primary" />
                New Member Growth
            </CardTitle>
            <CardDescription>{isYearly ? 'January - December 2024' : `${selectedMonth} 2024`}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={memberGrowthChartConfig} className="h-[300px] w-full">
                <LineChart data={memberGrowthChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => value.slice(0, 3)}/>
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                    <Line type="monotone" dataKey="newMembers" stroke="var(--color-newMembers)" strokeWidth={2} dot={{r: 4}} />
                </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    
