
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

export default function PricingPage() {
  return (
    <div className="max-w-5xl mx-auto py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Find the perfect plan for your church</h1>
        <p className="text-lg text-muted-foreground mt-2">Start for free, then choose a plan that fits your community's needs.</p>
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        {plans.map(plan => (
            <Card key={plan.name} className="flex flex-col">
                <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.users} Users</CardDescription>
                    <div className="pt-4">
                        <span className="text-4xl font-bold">${plan.price}</span>
                        <span className="text-muted-foreground">/month</span>
                    </div>
                </CardHeader>
                <CardContent className="flex-1">
                    <ul className="space-y-2">
                        {plan.features.map(feature => (
                            <li key={feature} className="flex items-center gap-2">
                                <Check className="size-4 text-primary" />
                                <span className="text-sm">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" asChild>
                        <Link href="/signup">{plan.cta}</Link>
                    </Button>
                </CardFooter>
            </Card>
        ))}
      </div>
    </div>
  );
}
