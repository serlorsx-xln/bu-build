import type { Role, UserStatus } from "@prisma/client";

/**
 * Demo people. `.invalid` addresses can never receive mail (RFC 2606), so
 * nobody can sign in as them and no notification email reaches a stranger.
 */
export const demoEmail = (username: string) => `${username}@demo.bubuild.invalid`;

export interface DemoPerson {
  username: string;
  name: string;
  headline: string;
  bio: string;
  skills: readonly string[];
  interests: readonly string[];
  faculty: string;
  major: string;
  year: number;
  lookingFor?: string;
  openToCollab?: boolean;
  role?: Role;
  status?: UserStatus;
  /** Days ago the account was created. */
  joined: number;
}

export const PEOPLE = [
  {
    username: "nicha",
    name: "Nicha Jaroenkit",
    headline: "Building an AI study buddy",
    bio: "CS student obsessed with LLMs and good coffee. Currently shipping a study app.",
    skills: ["developer", "Next.js", "Python", "LLMs"],
    interests: ["AI", "Startups", "Coffee"],
    faculty: "School of ICT",
    major: "Computer Science",
    year: 3,
    lookingFor: "A UI designer for StudyBuddy, and a hackathon team for BU Hack in March.",
    joined: 96,
  },
  {
    username: "krit",
    name: "Krit Suwan",
    headline: "Indie filmmaker & editor",
    bio: "I make short films about Bangkok nightlife. Looking for sound designers.",
    skills: ["editor", "Cinematography", "Premiere Pro"],
    interests: ["Film", "Music", "Photography"],
    faculty: "School of Communication Arts",
    major: "Film",
    year: 2,
    lookingFor: "Sound designer and colorist to finish a festival short.",
    joined: 90,
  },
  {
    username: "ploy",
    name: "Ploy Thanaporn",
    headline: "Designer who loves brand systems",
    bio: "Visual designer. I help founders look credible. Figma all day.",
    skills: ["designer", "Figma", "Branding", "Motion"],
    interests: ["Design", "Startup", "Creator"],
    faculty: "School of Fine and Applied Arts",
    major: "Communication Design",
    year: 4,
    lookingFor: "Student founders who need a brand identity. Free, for my portfolio.",
    joined: 88,
  },
  {
    username: "win",
    name: "Win Phongsathorn",
    headline: "Opening a specialty matcha cart",
    bio: "Business student turning a campus matcha obsession into a real cart.",
    skills: ["marketer", "cofounder", "Operations", "Sales"],
    interests: ["Food", "Business", "Events"],
    faculty: "School of Business",
    major: "Entrepreneurship",
    year: 3,
    joined: 75,
  },
  {
    username: "lena",
    name: "Lena Fischer",
    headline: "Exchange student, motion and 3D",
    bio: "Exchange student from Berlin for two semesters. Blender, After Effects and a lot of street photography.",
    skills: ["designer", "photographer", "Blender", "After Effects"],
    interests: ["Design", "Film", "Photography"],
    faculty: "School of Fine and Applied Arts",
    major: "Exchange, Digital Media",
    year: 3,
    lookingFor: "Any creative project where I can do motion graphics. English please, my Thai is still basic.",
    joined: 61,
  },
  {
    username: "arjun",
    name: "Arjun Mehta",
    headline: "Backend dev, hackathon regular",
    bio: "International student in Computer Science. Five hackathons, two wins. I like APIs, databases and shipping on Sunday night.",
    skills: ["developer", "Go", "PostgreSQL", "AWS"],
    interests: ["Startups", "Tech", "Competition"],
    faculty: "School of ICT",
    major: "Computer Science",
    year: 2,
    lookingFor: "A team for the next hackathon. I bring the backend, you bring design or pitch.",
    joined: 58,
  },
  {
    username: "pim",
    name: "Pimchanok Rattana",
    headline: "Singer-songwriter, club president",
    bio: "President of the BU acoustic club. I write in Thai and English and produce in Logic.",
    skills: ["musician", "producer", "Logic Pro", "Vocals"],
    interests: ["Music", "Events", "Creator"],
    faculty: "School of Communication Arts",
    major: "Music Business",
    year: 3,
    lookingFor: "A videographer for a music video, and bands for the club showcase in February.",
    joined: 52,
  },
  {
    username: "tan",
    name: "Tanakorn Kittisak",
    headline: "Marketing, growth and copy",
    bio: "I run social for two campus clubs and love writing launch copy.",
    skills: ["marketer", "writer", "TikTok", "Copywriting"],
    interests: ["Startups", "Business", "Food"],
    faculty: "School of Business",
    major: "Marketing",
    year: 4,
    joined: 44,
  },
  {
    username: "mai",
    name: "ศิริพร วัฒนกุล",
    headline: "ทำพอดแคสต์และเขียนบท",
    bio: "เรียนวารสาร ชอบสัมภาษณ์คนธรรมดาที่มีเรื่องไม่ธรรมดา ทำพอดแคสต์มาแล้ว 14 ตอน",
    skills: ["writer", "producer", "เขียนบท", "ตัดต่อเสียง"],
    interests: ["พอดแคสต์", "งานเขียน", "ภาพยนตร์"],
    faculty: "คณะนิเทศศาสตร์",
    major: "วารสารศาสตร์",
    year: 3,
    lookingFor: "คนช่วยตัดต่อเสียง และแขกรับเชิญที่มีเรื่องอยากเล่า",
    joined: 30,
  },
  {
    username: "beam",
    name: "ภูริภัทร แสงทอง",
    headline: "ทำเกมอินดี้ด้วย Unity",
    bio: "ปีสองสาขาเกม ทำเกมมือถือและบอร์ดเกมกับเพื่อนช่วงเสาร์อาทิตย์",
    skills: ["developer", "tester", "Unity", "C#"],
    interests: ["เกม", "บอร์ดเกม", "3D"],
    faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม",
    major: "เกมและสื่ออินเทอร์แอคทีฟ",
    year: 2,
    lookingFor: "คนวาดภาพตัวละคร และคนมาลองเล่นเวอร์ชันทดสอบ",
    joined: 12,
  },
  {
    username: "may_mod",
    name: "May Chaiyo",
    headline: "Student moderator",
    bio: "I look after reports and help new members find their first project.",
    skills: ["teammate", "Community"],
    interests: ["Campus", "Events"],
    faculty: "School of Humanities",
    major: "English",
    year: 4,
    role: "MODERATOR",
    joined: 80,
  },
  {
    username: "nut_quiet",
    name: "Nut Saelim",
    headline: "",
    bio: "",
    skills: [],
    interests: [],
    faculty: "School of Law",
    major: "Law",
    year: 1,
    openToCollab: false,
    status: "SUSPENDED",
    joined: 20,
  },
  {
    username: "quickcash_bkk",
    name: "Quick Cash BKK",
    headline: "Earn from home",
    bio: "",
    skills: [],
    interests: [],
    faculty: "",
    major: "",
    year: 1,
    openToCollab: false,
    status: "BANNED",
    joined: 9,
  },
] as const satisfies readonly DemoPerson[];

export type PersonKey = (typeof PEOPLE)[number]["username"];
