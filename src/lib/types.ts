

export type Church = {
  id: string;
  name: string;
  settings?: {
    giving?: GivingSettings;
  };
};

export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  churchId: string;
  churchName: string;
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  subgroup?: string;
};

export type ChurchEvent = {
  id: string;
  churchId?: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  imageUrl?: string;
  category: 'Event' | 'Meeting' | 'Service' | 'Volunteer';
  volunteersNeeded?: number;
  volunteersSignedUp?: number;
  signedUpUids?: string[];
};

export type Offering = {
  id: string;
  churchId?: string;
  name: string;
  email: string;
  amount: number;
  date: string;
  method: 'Credit Card' | 'Bank Transfer' | 'Zelle' | 'Cash/Check';
  fund: 'General' | 'Missions' | 'Building';
};

export type AttendanceRecord = {
  id:string;
  churchId?: string;
  date: string;
  serviceType: 'Sunday Service' | 'Midweek Service' | 'Special Service';
  men: number;
  women: number;
  youth: number;
  children: number;
  total: number;
};

export type Member = {
  id:string;
  churchId?: string;
  name: string;
  email: string;
  address: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  birthday: string;
  subgroup?: string;
}

export type Sermon = {
  id: string;
  churchId?: string;
  title: string;
  speaker: string;
  date: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
};

export type Subgroup = {
    id: string;
    churchId?: string;
    name: string;
    description: string;
    leaderName: string;
}

export type BankDetails = {
    bankName: string;
    accountName: string;
    accountNumber: string;
    routingNumber: string;
};

export type GivingSettings = {
    bankDetails: BankDetails;
    zelleEmail: string;
}

export type SundaySchoolMaterial = {
    id: string;
    churchId?: string;
    teacher: string;
    date: string;
    content: string;
    status: 'published' | 'archived' | 'draft';
};

export type Announcement = {
  id: string;
  churchId?: string;
  title: string;
  content: string;
  date?: any;
};

export type ChatMessage = {
    id: string;
    chatId: string; // Will be churchId or 'global'
    senderUid: string;
    senderName: string;
    senderChurchName: string;
    text: string;
    timestamp?: {
        seconds: number;
        nanoseconds: number;
    };
}
