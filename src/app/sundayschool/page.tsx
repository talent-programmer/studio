
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { SundaySchoolMaterial } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format } from 'date-fns';
import { BookOpenCheck } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export default function SundaySchoolPage() {
    const { user } = useAuth();
    const [materials, setMaterials] = React.useState<SundaySchoolMaterial[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    
    React.useEffect(() => {
        if (!user?.churchId || !db) {
            setIsLoading(false);
            return;
        }

        const materialsRef = collection(db, "sundayschoolmaterials");
        const q = query(
            materialsRef, 
            where("churchId", "==", user.churchId), 
            where("status", "==", "published"), 
            orderBy("date", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const materialsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SundaySchoolMaterial[];
            setMaterials(materialsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching sunday school materials:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

  return (
    <div>
      <PageHeader
        title="Sunday School Lessons"
        description="Access recent and upcoming Sunday school materials."
      />
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <BookOpenCheck className="size-6 text-primary"/>
                Available Lessons
            </CardTitle>
            <CardDescription>Click on a lesson to view the content.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : materials.length > 0 ? (
                 <Accordion type="single" collapsible className="w-full">
                    {materials.map(material => (
                        <AccordionItem key={material.id} value={material.id}>
                            <AccordionTrigger>
                                <div className="flex flex-col items-start text-left">
                                    <span className="font-semibold text-base">{format(new Date(material.date), 'MMMM do, yyyy')}</span>
                                    <span className="text-sm text-muted-foreground">Taught by {material.teacher}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                               <div className="prose max-w-none dark:prose-invert whitespace-pre-wrap">
                                 {material.content}
                               </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            ) : (
                <p className="text-muted-foreground text-center py-8">No Sunday school lessons have been published yet.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
