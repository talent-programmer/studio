
'use client';

import * as React from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AttendanceRecord } from '@/lib/types';
import { Download, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function AttendanceReportsPage() {
    const { toast } = useToast();
    const { user } = useAuth();
    const [attendanceData, setAttendanceData] = React.useState<AttendanceRecord[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        if (!user?.churchId || !db) {
            setIsLoading(false);
            return;
        }

        const attendanceQuery = query(
            collection(db, 'attendance'),
            where('churchId', '==', user.churchId),
            orderBy('date', 'desc')
        );

        const unsubscribe = onSnapshot(attendanceQuery, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as AttendanceRecord[];
            setAttendanceData(data);
            setIsLoading(false);
        }, (error) => {
            console.error('Error fetching attendance data: ', error);
            toast({ title: 'Error', description: 'Failed to load attendance records.', variant: 'destructive'});
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user, toast]);

    const handleDownload = () => {
        if (attendanceData.length === 0) {
            toast({ title: 'No Data', description: 'There is no attendance data to download.'});
            return;
        }
        const header = ['Date', 'Service Type', 'Men', 'Women', 'Youth', 'Children', 'Total'];
        const rows = attendanceData.map(record => [
            record.date,
            record.serviceType,
            record.men,
            record.women,
            record.youth,
            record.children,
            record.total
        ].join(','));

        const csvContent = "data:text/csv;charset=utf-8," 
            + header.join(',') + "\n" 
            + rows.join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "attendance_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

  return (
    <div>
      <PageHeader
        title="Attendance Reports"
        description="View and manage all attendance records."
      >
        <Button variant="outline">
          <Upload className="mr-2 size-4" />
          Upload CSV
        </Button>
        <Button onClick={handleDownload}>
          <Download className="mr-2 size-4" />
          Download Data
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
          <CardDescription>
            A log of all attendance records for services and events.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Service Type</TableHead>
                <TableHead className="text-center">Men</TableHead>
                <TableHead className="text-center">Women</TableHead>
                <TableHead className="text-center">Youth</TableHead>
                <TableHead className="text-center">Children</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-10 mx-auto" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-10 mx-auto" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-10 mx-auto" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-5 w-10 mx-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                    </TableRow>
                  ))
              ) : attendanceData.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                        No attendance records found.
                    </TableCell>
                </TableRow>
              ) : (
                attendanceData.map((record) => (
                    <TableRow key={record.id}>
                    <TableCell className="font-medium">
                        {new Date(record.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                        <Badge variant="outline">{record.serviceType}</Badge>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">{record.men}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{record.women}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{record.youth}</TableCell>
                    <TableCell className="text-center text-muted-foreground">{record.children}</TableCell>
                    <TableCell className="text-right font-semibold">
                        {record.total}
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
