
'use client';

import * as React from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { sundaySchoolData } from '@/lib/data';
import type { SundaySchoolMaterial } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format } from 'date-fns';
import { BookOpenCheck } from 'lucide-react';

export default function SundaySchoolPage() {
    const publishedMaterials = sundaySchoolData.filter(material => material.status === 'published');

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
            {publishedMaterials.length > 0 ? (
                 <Accordion type="single" collapsible className="w-full">
                    {publishedMaterials.map(material => (
                        <AccordionItem key={material.id} value={material.id}>
                            <AccordionTrigger>
                                <div className="flex flex-col items-start">
                                    <span className="font-semibold text-lg">{format(new Date(material.date), 'MMMM do, yyyy')}</span>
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
                <p className="text-muted-foreground">No Sunday school lessons have been published yet.</p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
