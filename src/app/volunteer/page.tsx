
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
import type { ChurchEvent } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot, doc, updateDoc, increment, arrayUnion, arrayRemove, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function VolunteerPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [opportunities, setOpportunities] = React.useState<ChurchEvent[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user?.churchId || !db) {
      setIsLoading(false);
      return;
    }

    const oppsRef = collection(db, 'events');
    const q = query(oppsRef, where("churchId", "==", user.churchId), where("category", "==", "Volunteer"), orderBy("date", "asc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const oppsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChurchEvent[];
        setOpportunities(oppsData);
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching volunteer opportunities:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSignUp = async (opportunity: ChurchEvent) => {
    if (!user || !db) return;

    if ((opportunity.volunteersSignedUp || 0) >= (opportunity.volunteersNeeded || 1)) {
        toast({ title: 'This role is already full.', variant: 'destructive'});
        return;
    }
    
    if (opportunity.signedUpUids?.includes(user.uid)) {
        toast({ title: 'You are already signed up for this role.'});
        return;
    }

    try {
        const oppRef = doc(db, 'events', opportunity.id);
        await updateDoc(oppRef, {
            volunteersSignedUp: increment(1),
            signedUpUids: arrayUnion(user.uid)
        });
      
        toast({
            title: 'Successfully Signed Up!',
            description: `Thank you for volunteering for "${opportunity.title}".`,
        });

    } catch (error) {
        console.error("Error signing up for volunteer role:", error);
        toast({
            title: 'Sign Up Failed',
            description: 'There was an error signing you up. Please try again.',
            variant: 'destructive',
        });
    }
  };

  const handleCancel = async (opportunity: ChurchEvent) => {
    if (!user || !db) return;

    try {
        const oppRef = doc(db, 'events', opportunity.id);
        await updateDoc(oppRef, {
            volunteersSignedUp: increment(-1),
            signedUpUids: arrayRemove(user.uid)
        });
      
        toast({
            title: 'Cancelled Commitment',
            description: `Your sign-up for "${opportunity.title}" has been cancelled.`,
        });

    } catch (error) {
        console.error("Error cancelling volunteer role:", error);
        toast({
            title: 'Cancellation Failed',
            description: 'There was an error cancelling your commitment. Please try again.',
            variant: 'destructive',
        });
    }
  };

  const getMyCommitments = () => {
      if (!user) return [];
      return opportunities.filter(opp => opp.signedUpUids?.includes(user.uid));
  }

  const myCommitments = getMyCommitments();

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
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                        </TableRow>
                    ))
                  ) : opportunities.length > 0 ? (
                    opportunities.map((opp) => (
                        <TableRow key={opp.id}>
                        <TableCell>
                            <div className="font-medium">{opp.title}</div>
                            <div className="text-sm text-muted-foreground hidden md:inline">
                            {opp.description}
                            </div>
                        </TableCell>
                        <TableCell>
                            <div>{format(new Date(opp.date), 'PPP')}</div>
                            <div className="text-sm text-muted-foreground">{opp.time}</div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-2">
                            <Progress value={((opp.volunteersSignedUp || 0) / (opp.volunteersNeeded || 1)) * 100} />
                            <span className="text-xs text-muted-foreground text-center">
                                {opp.volunteersSignedUp || 0} of {opp.volunteersNeeded || 1}
                            </span>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                            <Button
                            size="sm"
                            disabled={((opp.volunteersSignedUp || 0) >= (opp.volunteersNeeded || 1) && !opp.signedUpUids?.includes(user?.uid || '')) || !user}
                            onClick={() => handleSignUp(opp)}
                            >
                            {opp.signedUpUids?.includes(user?.uid || '') ? 'Signed Up' : 'Sign Up'}
                            </Button>
                        </TableCell>
                        </TableRow>
                    ))
                  ) : (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                            No volunteer openings at this time.
                        </TableCell>
                    </TableRow>
                  )}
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
              {myCommitments.length > 0 ? (
                <ul className="space-y-4">
                  {myCommitments.map(commitment => (
                      <li key={commitment.id} className="flex items-center justify-between">
                        <div>
                            <div className="font-medium">{commitment.title}</div>
                            <div className="text-sm text-muted-foreground">
                            {format(new Date(commitment.date), 'PPP')} at {commitment.time}
                            </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handleCancel(commitment)}>Cancel</Button>
                        </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">You have no upcoming volunteer commitments.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
