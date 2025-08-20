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
import { attendanceData } from '@/lib/data';
import { Download, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AttendanceReportsPage() {
    const getTotal = (record: (typeof attendanceData)[0]) => {
        return record.men + record.women + record.youth + record.children;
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
        <Button>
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
