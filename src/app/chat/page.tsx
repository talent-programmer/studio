
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { collection, addDoc, query, where, onSnapshot, orderBy, serverTimestamp } from 'firebase/firestore';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Loader2, Send } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import type { ChatMessage } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const chatSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.'),
});

type ChatFormValues = z.infer<typeof chatSchema>;

export default function ChatPage() {
  const { user } = useAuth();
  const [churchMessages, setChurchMessages] = React.useState<ChatMessage[]>([]);
  const [globalMessages, setGlobalMessages] = React.useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = React.useState('church');
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  const form = useForm<ChatFormValues>({
    resolver: zodResolver(chatSchema),
    defaultValues: { message: '' },
  });

  const scrollToBottom = () => {
    setTimeout(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, 100);
  }

  React.useEffect(() => {
      scrollToBottom();
  }, [churchMessages, globalMessages, activeTab]);
  
  React.useEffect(() => {
    if (!db || !user?.churchId) return;

    // Listener for church-specific chat
    const churchChatQuery = query(
        collection(db, 'chatMessages'), 
        where('chatId', '==', user.churchId),
        orderBy('timestamp', 'asc')
    );
    const unsubscribeChurch = onSnapshot(churchChatQuery, (snapshot) => {
        const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChatMessage[];
        setChurchMessages(messagesData);
    });

    // Listener for global chat
    const globalChatQuery = query(
        collection(db, 'chatMessages'),
        where('chatId', '==', 'global'),
        orderBy('timestamp', 'asc')
    );
    const unsubscribeGlobal = onSnapshot(globalChatQuery, (snapshot) => {
        const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChatMessage[];
        setGlobalMessages(messagesData);
    });

    return () => {
        unsubscribeChurch();
        unsubscribeGlobal();
    };
  }, [user]);

  async function onSubmit(data: ChatFormValues) {
    if (!db || !user) return;
    setIsLoading(true);
    form.reset();

    const newMessage: Omit<ChatMessage, 'id' | 'timestamp'> = {
        text: data.message,
        chatId: activeTab === 'church' ? user.churchId! : 'global',
        senderUid: user.uid,
        senderName: user.displayName || 'Anonymous',
        senderChurchName: user.churchName,
    };

    try {
        await addDoc(collection(db, 'chatMessages'), {
            ...newMessage,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error("Error sending message:", error);
    } finally {
        setIsLoading(false);
    }
  }

  const messagesToShow = activeTab === 'church' ? churchMessages : globalMessages;

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <PageHeader
        title="Community Chat"
        description="Connect with members from your church or the global community."
      />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="church">My Church</TabsTrigger>
            <TabsTrigger value="global">Global Community</TabsTrigger>
          </TabsList>
            <Card className="flex-1 flex flex-col mt-4">
                <CardContent className="flex-1 p-6 overflow-hidden">
                    <ScrollArea className="h-full" ref={scrollAreaRef}>
                        <div className="space-y-4 pr-4">
                            {messagesToShow.map((message) => (
                                <div key={message.id} className={cn('flex items-start gap-3', message.senderUid === user?.uid ? 'justify-end' : 'justify-start')}>
                                  {message.senderUid !== user?.uid && (
                                       <Avatar className="h-8 w-8">
                                            <AvatarFallback>{message.senderName?.charAt(0).toUpperCase()}</AvatarFallback>
                                       </Avatar>
                                   )}
                                  <div className={cn(
                                       "flex flex-col gap-1 max-w-xs md:max-w-md",
                                       message.senderUid === user?.uid && 'items-end'
                                   )}>
                                       <div className="text-xs text-muted-foreground flex items-center gap-2">
                                           <span>{message.senderUid === user?.uid ? 'You' : message.senderName}</span>
                                           {activeTab === 'global' && <Badge variant="secondary">{message.senderChurchName}</Badge>}
                                       </div>
                                       <div className={cn('rounded-xl p-3 text-sm break-words', message.senderUid === user?.uid ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none')}>
                                           <p>{message.text}</p>
                                       </div>
                                   </div>
                                   {message.senderUid === user?.uid && (
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback>{user?.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                                        </Avatar>
                                   )}
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
                <CardFooter className="pt-6 border-t">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full items-center space-x-2">
                    <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                        <FormItem className="flex-1">
                            <FormControl>
                            <Input placeholder={`Message in ${activeTab === 'church' ? 'My Church' : 'Global'}...`} autoComplete="off" {...field} />
                            </FormControl>
                        </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                        <span className="sr-only">Send</span>
                    </Button>
                    </form>
                </Form>
                </CardFooter>
            </Card>
      </Tabs>
    </div>
  );
}
