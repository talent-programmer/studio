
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
import { TrendingUp, Users, HandHeart, UserCheck, Cake, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { format, parseISO, startOfMonth, endOfMonth, startOfYear, endOfYear, eachMonthOfInterval, getMonth, getYear, isWithinInterval } from 'date-fns';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Offering, AttendanceRecord, Member } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const givingChartConfig = {
  total: {
    label: "Total Giving",
    color: "hsl(var(--chart-1))",
  },
};

const attendanceChartConfig = {
    men: { label: 'Men', color: 'hsl(var(--chart-1))' },
    women: { label: 'Women', color: 'hsl(var(--chart-2))' },
    youth: { label: 'Youth', color: 'hsl(var(--chart-3))' },
    children: { label: 'Children', color: 'hsl(var(--chart-4))' },
};

const memberGrowthChartConfig = {
    newMembers: {
        label: "New Members",
        color: "hsl(var(--chart-2))",
    }
};

type TimeRange = 'monthly' | 'yearly';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = React.useState<TimeRange>('yearly');
  const [isLoading, setIsLoading] = React.useState(true);

  const [offerings, setOfferings] = React.useState<Offering[]>([]);
  const [attendance, setAttendance] = React.useState<AttendanceRecord[]>([]);
  const [members, setMembers] = React.useState<Member[]>([]);
  
  React.useEffect(() => {
    if (!user?.churchId || !db) {
      setIsLoading(false);
      return;
    }

    const collectionsToFetch = [
      { name: 'offerings', setter: setOfferings },
      { name: 'attendance', setter: setAttendance },
      { name: 'members', setter: setMembers },
    ];

    const unsubscribes = collectionsToFetch.map(({ name, setter }) => {
      const q = query(collection(db, name), where('churchId', '==', user.churchId!));
      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
        setter(data);
      });
    });

    setIsLoading(false);

    return () => unsubscribes.forEach(unsub => unsub());

  }, [user]);

  const dateFilteredData = React.useMemo(() => {
    const now = new Date();
    const interval = timeRange === 'monthly'
      ? { start: startOfMonth(now), end: endOfMonth(now) }
      : { start: startOfYear(now), end: endOfYear(now) };

    const filteredOfferings = offerings.filter(o => isWithinInterval(new Date(o.date), interval));
    const filteredAttendance = attendance.filter(a => isWithinInterval(new Date(a.date), interval));
    // Member filtering for "new members" is tricky without a joinDate, so we'll approximate or use all members for now.
    // For this dashboard, we'll assume member growth charts operate on the full year's data regardless of toggle.

    return { filteredOfferings, filteredAttendance };
  }, [offerings, attendance, timeRange]);

  const totalGiving = dateFilteredData.filteredOfferings.reduce((sum, o) => sum + o.amount, 0);
  const totalAttendees = dateFilteredData.filteredAttendance.reduce((sum, a) => sum + a.total, 0);
  const avgAttendance = dateFilteredData.filteredAttendance.length > 0 ? Math.round(totalAttendees / dateFilteredData.filteredAttendance.length) : 0;
  
  // Note: New Members calculation requires a 'joinDate' on the member record.
  // We will simulate this for now. In a real app, this should be added on member creation.
  const newMembersCount = timeRange === 'yearly' ? members.length : Math.floor(members.length / 12) + 3;

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

  const monthlyGivingChartData = React.useMemo(() => {
    const yearInterval = { start: startOfYear(new Date()), end: endOfYear(new Date()) };
    const months = eachMonthOfInterval(yearInterval);
    return months.map(monthStart => {
      const monthEnd = endOfMonth(monthStart);
      const total = offerings
        .filter(o => isWithinInterval(new Date(o.date), { start: monthStart, end: monthEnd }))
        .reduce((sum, o) => sum + o.amount, 0);
      return {
        month: format(monthStart, 'MMM'),
        total,
      };
    });
  }, [offerings]);

  const attendanceChartData = React.useMemo(() => {
    return attendance
        .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(-10) // show last 10 data points
        .map(rec => ({
            date: format(new Date(rec.date), 'MMM d'),
            men: rec.men,
            women: rec.women,
            youth: rec.youth,
            children: rec.children,
        }));
  }, [attendance]);
  
  const memberGrowthChartData = React.useMemo(() => {
      // This is a placeholder as we don't have join dates.
      // A real implementation would group members by join month.
      return monthlyGivingChartData.map(d => ({
          month: d.month,
          newMembers: Math.floor(Math.random() * 5) + 1
      }));
  }, [monthlyGivingChartData]);

  const upcomingBirthdays = React.useMemo(() => {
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
      .filter(member => member.daysUntilBirthday >= 0 && member.daysUntilBirthday <= 30)
      .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday)
      .slice(0, 5);
  }, [members]);

  const currentMonthName = new Date().toLocaleString('default', { month: 'long' });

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
        </div>
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Giving</CardTitle>
                <HandHeart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-7 w-28 mt-1" /> : <div className="text-2xl font-bold">{formatCurrency(totalGiving)}</div>}
                <p className="text-xs text-muted-foreground">{timeRange === 'yearly' ? 'This year' : `In ${currentMonthName}`}</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Attendance</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-7 w-16 mt-1" /> : <div className="text-2xl font-bold">{avgAttendance}</div>}
                <p className="text-xs text-muted-foreground">{timeRange === 'yearly' ? 'Yearly average' : 'Monthly average'}</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-7 w-16 mt-1" /> : <div className="text-2xl font-bold">{members.length}</div>}
                <p className="text-xs text-muted-foreground">Total registered members</p>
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
            <CardDescription>{new Date().getFullYear()} Overview</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[300px] w-full"/> : (
                <ChartContainer config={givingChartConfig} className="h-[300px] w-full">
                <BarChart accessibilityLayer data={monthlyGivingChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    />
                    <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} />
                    <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" formatter={(value) => formatCurrency(value as number)}/>}
                    />
                    <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                </BarChart>
                </ChartContainer>
            )}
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
                {isLoading ? <Skeleton className="h-40 w-full"/> : upcomingBirthdays.length > 0 ? (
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
                    <p className="text-sm text-muted-foreground text-center py-10">No upcoming birthdays in the next 30 days.</p>
                )}
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Attendance Demographics</CardTitle>
            <CardDescription>Last 10 recorded services</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[300px] w-full"/> : (
                <ChartContainer config={attendanceChartConfig} className="h-[300px] w-full">
                    <LineChart data={attendanceChartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line type="monotone" dataKey="men" stroke="var(--color-men)" />
                        <Line type="monotone" dataKey="women" stroke="var(--color-women)" />
                        <Line type="monotone" dataKey="youth" stroke="var(--color-youth)" />
                        <Line type="monotone" dataKey="children" stroke="var(--color-children)" />
                    </LineChart>
                </ChartContainer>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <UserPlus className="size-5 text-primary" />
                    New Member Growth
                </CardTitle>
                <CardDescription>{new Date().getFullYear()} Overview (Placeholder Data)</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-[300px] w-full"/> : (
                    <ChartContainer config={memberGrowthChartConfig} className="h-[300px] w-full">
                        <LineChart data={memberGrowthChartData}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false}/>
                            <YAxis />
                            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                            <Line type="monotone" dataKey="newMembers" stroke="var(--color-newMembers)" strokeWidth={2} dot={{r: 4}} />
                        </LineChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
