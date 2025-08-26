
import type { ChurchEvent, Offering, AttendanceRecord, Member, Sermon, Subgroup, SundaySchoolMaterial, Announcement } from './types';

export const upcomingActivities: ChurchEvent[] = [
  {
    id: '1',
    title: 'Sunday Morning Service',
    date: '2024-07-28',
    time: '10:00 AM',
    location: 'Main Sanctuary',
    description: 'Join us for our weekly worship service.',
    category: 'Service',
  },
  {
    id: '2',
    title: 'Youth Group Night',
    date: '2024-07-31',
    time: '7:00 PM',
    location: 'Youth Hall',
    description: 'Games, discussion, and fun for all youth.',
    category: 'Event',
  },
  {
    id: '3',
    title: 'Leadership Meeting',
    date: '2024-08-02',
    time: '6:30 PM',
    location: 'Conference Room',
    description: 'Monthly meeting for church leadership.',
    category: 'Meeting',
  },
];

export const volunteerOpportunities: ChurchEvent[] = [
  {
    id: '1',
    title: 'Sunday School Teacher',
    date: 'Weekly',
    time: '10:00 AM',
    location: 'Classroom 2',
    description: 'Teach children about faith in an engaging way.',
    category: 'Volunteer',
  },
  {
    id: '4',
    title: 'Community Food Drive',
    date: '2024-08-10',
    time: '9:00 AM - 1:00 PM',
    location: 'Parking Lot',
    description: 'Help sort and distribute food to those in need.',
    category: 'Volunteer',
  },
];

export const events: ChurchEvent[] = [
    {
        id: 'ev1',
        title: 'Annual Church Picnic',
        date: '2024-08-17',
        time: '12:00 PM - 4:00 PM',
        location: 'Central Park, Meadow',
        description: 'Join us for a day of fun, food, and fellowship! We\'ll have games for all ages, a potluck lunch, and plenty of time to connect.',
        imageUrl: 'https://placehold.co/600x400.png',
        category: 'Event'
    },
    {
        id: 'ev2',
        title: 'Guest Speaker Night',
        date: '2024-09-05',
        time: '7:00 PM',
        location: 'Main Sanctuary',
        description: 'We are excited to welcome Dr. Emily Carter who will be sharing a special message on finding purpose.',
        imageUrl: 'https://placehold.co/600x400.png',
        category: 'Event'
    },
    {
        id: 'ev3',
        title: 'Worship & Prayer Night',
        date: '2024-09-20',
        time: '7:30 PM',
        location: 'Main Sanctuary',
        description: 'A dedicated evening of worship, prayer, and reflection. Come seek God\'s presence with us.',
        imageUrl: 'https://placehold.co/600x400.png',
        category: 'Service'
    }
];

export const announcements: Announcement[] = [
    { id: '1', title: 'New Sermon Series', content: 'Starting this Sunday, we begin our new series on the book of Psalms. Don\'t miss it!' },
    { id: '2', title: 'Church Picnic', content: 'Join us for our annual church picnic on August 17th at Central Park. Sign up in the foyer.' },
    { id: '3', title: 'Call for Volunteers', content: 'We are in need of more volunteers for our childrens ministry. Please see Pastor John if you are interested.' },
]

export const offeringData: Offering[] = [
    { id: '1', name: 'John Doe', email: 'john.doe@example.com', amount: 100, date: '2024-07-01', method: 'Credit Card'},
    { id: '2', name: 'Jane Smith', email: 'jane.smith@example.com', amount: 50, date: '2024-07-05', method: 'Bank Transfer' },
    { id: '3', name: 'Peter Jones', email: 'peter.jones@example.com', amount: 75, date: '2024-07-12', method: 'Credit Card'},
    { id: '4', name: 'Mary Williams', email: 'mary.w@example.com', amount: 200, date: '2024-07-19', method: 'Credit Card'},
    { id: '5', name: 'David Brown', email: 'd.brown@example.com', amount: 25, date: '2024-07-22', method: 'Bank Transfer'},
    { id: '6', name: 'John Doe', email: 'john.doe@example.com', amount: 150, date: '2024-07-25', method: 'Bank Transfer'},
];

export const attendanceData: AttendanceRecord[] = [
    { id: '1', date: '2024-07-07', serviceType: 'Sunday Service', men: 50, women: 65, youth: 25, children: 30 },
    { id: '2', date: '2024-07-14', serviceType: 'Sunday Service', men: 48, women: 62, youth: 22, children: 28 },
    { id: '3', date: '2024-07-21', serviceType: 'Sunday Service', men: 55, women: 70, youth: 30, children: 35 },
    { id: '4', date: '2024-07-28', serviceType: 'Special Service', men: 52, women: 68, youth: 28, children: 32 },
];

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


// Data for charts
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


export const subgroups: Subgroup[] = [
    { id: '1', name: 'Youth Leaders', description: 'Volunteers who lead the youth group activities.', leaderName: 'Alice Johnson', memberCount: 5 },
    { id: '2', name: 'Welcome Team', description: 'Greeters and ushers for Sunday services.', leaderName: 'Bob Williams', memberCount: 12 },
    { id: '3', name: 'Worship Band', description: 'Musicians and vocalists on the worship team.', leaderName: 'Charlie Brown', memberCount: 8 },
    { id: '4', name: 'Community Outreach', description: 'Organizes and runs community service events.', leaderName: 'Alice Johnson', memberCount: 15 },
];

export const sundaySchoolData: SundaySchoolMaterial[] = [
    { 
        id: '1', 
        teacher: 'Alice Johnson', 
        date: '2024-07-28', 
        content: 'Lesson 1: The Story of Creation. We will explore Genesis 1 and learn about God\'s power and creativity. Activities will include drawing our favorite animals.', 
        status: 'published' 
    },
    { 
        id: '2', 
        teacher: 'Bob Williams', 
        date: '2024-08-04', 
        content: 'Lesson 2: Noah\'s Ark. We will learn about obedience and God\'s promises through the story of Noah. We will build a small ark with craft sticks.', 
        status: 'published' 
    },
    { 
        id: '3', 
        teacher: 'Alice Johnson', 
        date: '2024-08-11', 
        content: 'Lesson 3: David and Goliath. A lesson on courage and faith. We will discuss how we can face our own "giants".', 
        status: 'draft' 
    },
    { 
        id: '4', 
        teacher: 'Charlie Brown', 
        date: '2024-07-21', 
        content: 'Lesson from last week: The Good Samaritan. Discussing the importance of kindness to everyone.', 
        status: 'archived' 
    },
];

// Placeholder for members data until it's connected to Firestore.
export const members: Member[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice.j@example.com', address: '123 Main St, Anytown, USA', phone: '555-0101', gender: 'Female', birthday: '1985-08-15', subgroup: 'Youth Leaders' },
  { id: '2', name: 'Bob Williams', email: 'bob.w@example.com', address: '456 Oak Ave, Anytown, USA', phone: '555-0102', gender: 'Male', birthday: '1992-09-20', subgroup: 'Welcome Team' },
  { id: '3', name: 'Charlie Brown', email: 'charlie.b@example.com', address: '789 Pine Ln, Anytown, USA', phone: '555-0103', gender: 'Male', birthday: '1978-07-30' },
  { id: '4', name: 'John Doe', email: 'john.doe@example.com', address: '101 Maple St, Anytown, USA', phone: '555-0104', gender: 'Male', birthday: '1988-12-25', subgroup: 'Community Outreach' },
];
