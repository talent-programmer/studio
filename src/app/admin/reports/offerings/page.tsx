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
import { offeringData } from '@/lib/data';
import { Download, Upload } from 'lucide-react';

export default function OfferingReportsPage() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div>
      <PageHeader
        title="Offering Reports"
        description="View and manage all online giving records."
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
          <CardTitle>Recent Donations</CardTitle>
          <CardDescription>
            A log of all offerings received through the online giving platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="hidden sm:table-cell">Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offeringData.map((offering) => (
                <TableRow key={offering.id}>
                  <TableCell className="font-medium">{offering.name}</TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{offering.email}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {new Date(offering.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{offering.method}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(offering.amount)}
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
