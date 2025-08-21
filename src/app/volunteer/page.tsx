
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { volunteerOpportunities as initialVolunteerOpportunities } from '@/lib/data';
import type { ChurchEvent } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

export default function VolunteerPage() {
  const { toast } = useToast();
  // In a real app, volunteersSignedUp would be managed dynamically
  const [opportunities, setOpportunities] = React.useState(initialVolunteerOpportunities.map(o => ({...o, volunteersSignedUp: Math.floor(Math.random() * (o.volunteersNeeded || 5)), volunteersNeeded: o.volunteersNeeded || 5 })));

  const handleSignUp = (opportunityId: string) => {
    let opportunityTitle = '';
    
    setOpportunities(currentOpportunities =>
      currentOpportunities.map(opp => {
        if (opp.id === opportunityId && opp.volunteersSignedUp! < opp.volunteersNeeded!) {
          opportunityTitle = opp.title;
          return { ...opp, volunteersSignedUp: opp.volunteersSignedUp! + 1 };
        }
        return opp;
      })
    );

    if (opportunityTitle) {
      toast({
        title: 'Successfully Signed Up!',
        description: `Thank you for volunteering for "${opportunityTitle}".`,
      });
    }
  };

  return (
    <div>
      <PageHeader
        title="Volunteer Opportunities"
        description="Find ways to serve and use your gifts in our community."
      />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Current Openings</CardTitle>
              <CardDescription>
                These are the current areas where we need your help.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Commitment</TableHead>
                    <TableHead className="w-[150px]">Filled</TableHead>
                    <TableHead className="text-right w-[120px]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {opportunities.map((opp) => (
                    <TableRow key={opp.id}>
                      <TableCell>
                        <div className="font-medium">{opp.title}</div>
                        <div className="text-sm text-muted-foreground hidden md:inline">
                          {opp.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{opp.date}</div>
                        <div className="text-sm text-muted-foreground">{opp.time}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <Progress value={(opp.volunteersSignedUp! / opp.volunteersNeeded!) * 100} />
                          <span className="text-xs text-muted-foreground text-center">
                            {opp.volunteersSignedUp} of {opp.volunteersNeeded}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          disabled={opp.volunteersSignedUp! >= opp.volunteersNeeded!}
                          onClick={() => handleSignUp(opp.id)}
                        >
                          Sign Up
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>My Commitments</CardTitle>
              <CardDescription>
                Thank you for your service! Here are your upcoming volunteer roles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                <li className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Youth Group Helper</div>
                    <div className="text-sm text-muted-foreground">
                      2024-07-31 at 7:00 PM
                    </div>
                  </div>
                  <Badge variant="outline">Confirmed</Badge>
                </li>
                 <li className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Sunday School Teacher</div>
                    <div className="text-sm text-muted-foreground">
                      Weekly at 10:00 AM
                    </div>
                  </div>
                  <Badge variant="outline">Confirmed</Badge>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
