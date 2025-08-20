

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import Link from 'next/link';

const plans = [
    {
        name: 'Basic',
        price: 29,
        users: '0-100',
        features: ['Activity Calendar', 'Dashboard View', 'Volunteer Management', 'Online Giving'],
        cta: 'Get Started'
    },
    {
        name: 'Premium',
        price: 59,
        users: '101-200',
        features: ['All Basic features', 'Offering Reports', 'Attendance Recording', 'Analytical Dashboards'],
        cta: 'Choose Premium'
    },
    {
        name: 'Premium Plus',
        price: 100,
        users: '201-500',
        features: ['All Premium features', 'Smart Scheduling', 'AI Teaching Material Generator', 'Priority Support'],
        cta: 'Go Premium Plus'
    }
];

export default function AdminPricingPage() {
  return (
    <div>
      <PageHeader
        title="Subscription Management"
        description="View your current plan and billing details."
      />
       <Card className="max-w-md">
            <CardHeader>
                <CardTitle>Current Plan</CardTitle>
                <CardDescription>You are currently on the <span className="font-semibold text-primary">Premium Plus</span> plan.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm">Includes Smart Scheduling, AI Teaching Material Generator, and Priority Support.</p>
            </CardContent>
            <CardFooter className="gap-2">
                <Button>Upgrade Plan</Button>
                <Button variant="outline">Update Billing</Button>
            </CardFooter>
        </Card>
    </div>
  );
}
