
'use client';

import * as React from 'react';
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
import { attendanceData as initialAttendanceData } from '@/lib/data';
import type { AttendanceRecord } from '@/lib/types';
import { Download, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AttendanceReportsPage() {
    const [attendanceData, setAttendanceData] = React.useState<AttendanceRecord[]>(initialAttendanceData);

    const getTotal = (record: (typeof attendanceData)[0]) => {
        return record.men + record.women + record.youth + record.children;
    }

    const handleDownload = () => {
        const header = ['Date', 'Service Type', 'Men', 'Women', 'Youth', 'Children', 'Total'];
        const rows = attendanceData.map(record => [
            record.date,
            record.serviceType,
            record.men,
            record.women,
            record.youth,
            record.children,
            getTotal(record)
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
              {attendanceData.map((record) => (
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
                    {getTotal(record)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
