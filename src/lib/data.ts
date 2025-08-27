
import type { ChurchEvent, Offering, AttendanceRecord, Member, Sermon, Subgroup, SundaySchoolMaterial, Announcement } from './types';

// This file is now deprecated for most live data,
// but can be kept for initial seeding or as a reference.

export const events: ChurchEvent[] = [];
export const upcomingActivities: ChurchEvent[] = [];
export const volunteerOpportunities: ChurchEvent[] = [];
export const announcements: Announcement[] = [];
export const offeringData: Offering[] = [];
export const attendanceData: AttendanceRecord[] = [];
export const sermonData: Sermon[] = [
  {
    id: '1',
    title: 'The Good Shepherd',
    speaker: 'Pastor John',
    date: '2024-07-21',
    description: 'An encouraging message on Psalm 23 and the nature of God as our shepherd.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://placehold.co/600x400.png',
  },
  {
    id: '2',
    title: 'Faith Over Fear',
    speaker: 'Pastor John',
    date: '2024-07-14',
    description: 'A sermon on how to build a faith that withstands the trials and anxieties of life.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://placehold.co/600x400.png',
  },
  {
    id: '3',
    title: 'The Power of Forgiveness',
    speaker: 'Guest Speaker: Jane Doe',
    date: '2024-07-07',
    description: 'Exploring the transformative power of forgiveness in our relationships and with God.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://placehold.co/600x400.png',
  },
];
export const monthlyGivingChartData = [
  { month: "January", total: Math.floor(Math.random() * 5000) + 1000 },
  { month: "February", total: Math.floor(Math.random() * 5000) + 1000 },
  { month: "March", total: Math.floor(Math.random() * 5000) + 1000 },
  { month: "April", total: Math.floor(Math.random() * 5000) + 1000 },
  { month: "May", total: Math.floor(Math.random() * 5000) + 1000 },
  { month: "June", total: Math.floor(Math.random() * 5000) + 1000 },
]
export const attendanceChartData = [
  { date: "2024-07-07", Men: 50, Women: 65, Youth: 25, Children: 30 },
  { date: "2024-07-14", Men: 48, Women: 62, Youth: 22, Children: 28 },
  { date: "2024-07-21", Men: 55, Women: 70, Youth: 30, Children: 35 },
  { date: "2024-07-28", Men: 52, Women: 68, Youth: 28, Children: 32 },
]
export const memberGrowthChartData = [
    { month: "January", newMembers: 8 },
    { month: "February", newMembers: 10 },
    { month: "March", newMembers: 7 },
    { month: "April", newMembers: 12 },
    { month: "May", newMembers: 15 },
    { month: "June", newMembers: 9 },
];
export const volunteerCommitmentData = [
    { name: "Alice J.", commitments: 8 },
    { name: "John D.", commitments: 7 },
    { name: "Bob W.", commitments: 5 },
    { name: "Jane S.", commitments: 4 },
    { name: "Peter J.", commitments: 2 },
];
export const subgroups: Subgroup[] = [];
export const sundaySchoolData: SundaySchoolMaterial[] = [];
export const members: Member[] = [];

    