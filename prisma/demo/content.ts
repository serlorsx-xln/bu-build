import type { CollabType, ProjectStage, ProjectStatus, RequestStatus, SpaceRole } from "@prisma/client";
import type { CategorySlug, RoleSlug } from "../../src/lib/constants";
import type { PersonKey } from "./people";

/** Files in public/seed/covers, committed in git. Sources: scripts/fetch-seed-covers.mjs */
export const COVER = {
  campus: "/seed/covers/bu-campus.jpg",
  c2: "/seed/covers/bu-c2.jpg",
  stadium: "/seed/covers/bu-stadium.jpg",
  market: "/seed/covers/night-market.jpg",
  matcha: "/seed/covers/matcha.jpg",
  guitar: "/seed/covers/guitar.jpg",
  film: "/seed/covers/film-kit.jpg",
  electronics: "/seed/covers/electronics.jpg",
  mic: "/seed/covers/stage-mic.jpg",
  coding: "/seed/covers/coding.jpg",
  sewing: "/seed/covers/sewing.jpg",
  vinyl: "/seed/covers/vinyl.jpg",
} as const;

/** `team` is the official account, `owner` the account the demo is built around. */
export type ActorKey = PersonKey | "team" | "owner";

export interface DemoProject {
  key: string;
  author: ActorKey;
  title: string;
  /** Titles earlier seeds used, so those rows are updated instead of duplicated. */
  oldTitles?: string[];
  summary: string;
  body: string;
  category: CategorySlug;
  stage: ProjectStage;
  status?: ProjectStatus;
  tags: string[];
  roles: (RoleSlug | { role: RoleSlug; filled: true })[];
  note: string;
  contact?: string;
  space?: string;
  cover?: string;
  gallery?: string[];
  views: number;
  /** Days ago. */
  age: number;
  featured?: true;
  pinned?: true;
}

export interface DemoSpace {
  slug: string;
  name: string;
  description: string;
  icon?: string;
  banner?: string;
  isPrivate?: true;
  age: number;
  members: Partial<Record<ActorKey, SpaceRole>>;
}

export interface DemoRequest {
  project: string;
  from: ActorKey;
  type: CollabType;
  role?: RoleSlug;
  status: RequestStatus;
  message?: string;
  age: number;
}

export interface DemoComment {
  key: string;
  project: string;
  author: ActorKey;
  body: string;
  replyTo?: string;
  removed?: true;
  age: number;
}

export const SPACES: DemoSpace[] = [
  {
    slug: "startup-builders",
    name: "Startup Builders",
    description: "For BU students turning ideas into companies.",
    banner: COVER.c2,
    age: 85,
    members: { nicha: "OWNER", krit: "MEMBER", ploy: "MEMBER", win: "ADMIN", tan: "MEMBER", owner: "MEMBER" },
  },
  {
    slug: "bu-film-club",
    name: "BU Film Club",
    description: "ชมรมคนทำหนัง หาทีมกองถ่าย แชร์อุปกรณ์ และฉายหนังสั้นทุกสิ้นเดือน",
    banner: COVER.film,
    age: 70,
    members: { krit: "OWNER", owner: "ADMIN", lena: "MEMBER", mai: "MEMBER", pim: "MEMBER" },
  },
  {
    slug: "game-makers",
    name: "Game Makers",
    description: "Board games, mobile games and weekend jams. Beginners welcome.",
    age: 11,
    members: { beam: "OWNER", arjun: "MEMBER", lena: "MEMBER" },
  },
];

export const PROJECTS: DemoProject[] = [
  {
    key: "studybuddy",
    author: "nicha",
    title: "StudyBuddy: an AI tutor for BU courses",
    oldTitles: ["StudyBuddy - an AI tutor for BU courses", "StudyBuddy — an AI tutor for BU courses"],
    summary: "An AI study companion that turns lecture slides into quizzes and explanations.",
    body: "I'm building StudyBuddy, an AI tutor trained on course material. Upload slides, get instant flashcards, quizzes and plain-language explanations.\n\nThe MVP works for ICT courses. Next steps:\n\n- A cleaner quiz flow\n- Accounts and saved decks\n- A pilot with two classes before midterms",
    category: "tech",
    stage: "BUILDING",
    tags: ["ai", "web", "nextjs"],
    roles: ["developer", "designer"],
    note: "Looking for a cofounder + designer",
    contact: "In-app message",
    space: "startup-builders",
    cover: COVER.coding,
    views: 214,
    age: 6,
  },
  {
    key: "neon-soi",
    author: "krit",
    title: "Neon Soi: a short film about night markets",
    oldTitles: ["Neon Soi - a short film about night markets", "Neon Soi — a short film about night markets"],
    summary: "A 12-minute short capturing the people behind Bangkok's night markets.",
    body: "We've shot 70% of Neon Soi. Now I need a sound designer and a colorist to finish post.\n\nThe festival deadline is in 6 weeks. Portfolio reel available on request.",
    category: "film",
    stage: "BUILDING",
    tags: ["shortfilm", "indie", "photography"],
    roles: ["editor", "musician"],
    note: "Need sound design + color",
    space: "bu-film-club",
    cover: COVER.film,
    gallery: [COVER.film, COVER.market],
    views: 168,
    age: 9,
  },
  {
    key: "open-portfolio",
    author: "ploy",
    title: "Open design portfolio: collab on real briefs",
    oldTitles: ["Open design portfolio - collab on real briefs", "Open design portfolio — collab on real briefs"],
    summary: "Building a portfolio of real startup brand systems. Want founders to work with.",
    body: "I want to design brand identities for 3 student startups, for free, to build my portfolio. You get a full visual identity, I get real work. First come first served.",
    category: "design",
    stage: "IDEA",
    tags: ["branding", "ui-ux"],
    roles: ["teammate"],
    note: "Offering free design to founders",
    views: 97,
    age: 12,
  },
  {
    key: "matcha-cart",
    author: "win",
    title: "Matcha Cart: campus specialty matcha",
    oldTitles: ["Matcha Cart - campus specialty matcha", "Matcha Cart — campus specialty matcha"],
    summary: "A specialty matcha cart for the BU campus. Looking for a partner + marketer.",
    body: "I've sourced ceremonial matcha and have a cart design. I need someone for social media and a partner to split shifts and costs. Targeting a soft launch next month near Building A.",
    category: "food",
    stage: "PLANNING",
    tags: ["coffee", "streetfood", "ecommerce"],
    roles: ["marketer", "cofounder"],
    note: "Looking for a business partner",
    space: "startup-builders",
    cover: COVER.matcha,
    views: 143,
    age: 4,
  },
  {
    key: "makers-week",
    author: "team",
    title: "Campus Makers Week 2026: volunteer & showcase",
    oldTitles: ["Campus Makers Week 2026 - volunteer & showcase", "Campus Makers Week 2026 — volunteer & showcase"],
    summary: "A week-long campus build showcase. Recruiting student volunteers, hosts, and demo projects.",
    body: "BU Build is organizing Campus Makers Week: open demos, lightning talks and a project fair.\n\nWe're looking for students to help run events, promote on social, and showcase their own builds. Great for your portfolio and for meeting collaborators.",
    category: "events",
    stage: "PLANNING",
    tags: ["hackathon", "web", "competition"],
    roles: ["marketer", "developer", "teammate"],
    note: "Recruiting volunteers and demo projects",
    space: "startup-builders",
    cover: COVER.campus,
    views: 236,
    age: 3,
    pinned: true,
  },
  {
    key: "bu-hack-team",
    author: "arjun",
    title: "BU Hack 2027 team: need a designer and a pitcher",
    oldTitles: ["BU Hack 2027 team - need a designer and a pitcher"],
    summary: "Two developers looking for a product designer and someone who can pitch for the 36-hour BU Hack.",
    body: "We are two backend and mobile devs entering BU Hack in March (theme: campus sustainability). We need one product designer for flows and a strong presenter for the final pitch. We meet on Thursdays at the ICT building. English and Thai both fine.",
    category: "tech",
    stage: "IDEA",
    tags: ["hackathon", "competition", "sustainability"],
    roles: ["designer", "marketer"],
    note: "Hackathon team, 4 people",
    views: 88,
    age: 1,
  },
  {
    key: "acoustic-video",
    author: "pim",
    title: "Acoustic Club showcase: music video",
    oldTitles: ["Acoustic Club showcase - music video"],
    summary: "A one-take music video for our original song, filmed on campus for the February showcase.",
    body: "The BU Acoustic Club is releasing its first original song. We want a simple, beautiful one-take music video around the lake. Looking for a videographer and an editor. Credit plus a feature at the showcase.",
    category: "music",
    stage: "PLANNING",
    tags: ["lofi", "photography", "indie"],
    roles: ["photographer", "editor"],
    note: "Club project, credited",
    cover: COVER.guitar,
    views: 121,
    age: 5,
  },
  {
    key: "thrift-popup",
    author: "tan",
    title: "Campus thrift pop-up",
    summary: "A weekend second-hand clothing pop-up run by students, profits to the student fund.",
    body: "Pop-up thrift market on the main plaza for two weekends. I have the venue approval and the stock donations started. Need a designer for the posters and an Instagram-ready photographer.",
    category: "business",
    stage: "PLANNING",
    tags: ["sustainability", "ecommerce"],
    roles: ["designer", "photographer"],
    note: "Side project, weekends",
    views: 64,
    age: 8,
  },
  {
    key: "podcast",
    author: "mai",
    title: "พอดแคสต์ 'หลังเลิกเรียน' ซีซันสอง",
    summary: "คุยกับนักศึกษาที่ทำอะไรจริงจังนอกห้องเรียน ปล่อยทุกวันพุธ ซีซันแรกฟังไปแล้วกว่า 9,000 ครั้ง",
    body: "ซีซันแรกจบไปแล้ว 14 ตอน ซีซันสองอยากให้เสียงดีขึ้นและมีคลิปสั้นลงโซเชียลด้วย\n\nสิ่งที่ทีมใหม่จะได้ทำ:\n\n- ตัดต่อเสียงสัปดาห์ละหนึ่งตอน\n- ทำคลิปแนวตั้งความยาว 60 วินาที\n- ช่วยหาแขกรับเชิญจากคณะอื่น",
    category: "creator",
    stage: "LAUNCHED",
    tags: ["podcast", "documentary"],
    roles: ["editor", "producer"],
    note: "ทำเสาร์อาทิตย์ สัปดาห์ละ 3 ชั่วโมง",
    cover: COVER.mic,
    views: 176,
    age: 10,
  },
  {
    key: "board-game",
    author: "beam",
    title: "Rush Hour Rangsit: บอร์ดเกมรถติด",
    summary: "บอร์ดเกมแข่งกันกลับบ้านจากรังสิตช่วงหกโมงเย็น เล่น 2 ถึง 5 คน จบใน 30 นาที",
    body: "กติกาเวอร์ชันสามลงตัวแล้ว เล่นทดสอบไป 22 รอบ ตอนนี้ต้องการคนวาดการ์ดกับคนมาช่วยทดสอบให้ครบ 50 รอบก่อนสั่งพิมพ์",
    category: "gaming",
    stage: "SCALING",
    tags: ["boardgame", "indie"],
    roles: ["designer", "tester"],
    note: "นัดเล่นทุกวันศุกร์ที่ห้องชมรม",
    space: "game-makers",
    views: 109,
    age: 7,
  },
  {
    key: "commute-research",
    author: "arjun",
    title: "How BU students commute: open survey data",
    summary: "A small research project on travel time to campus. 312 answers so far, open dataset at the end.",
    body: "We collected the first 312 answers last semester. The project is paused until we find someone comfortable with statistics to review the method before we publish.",
    category: "research",
    stage: "PAUSED",
    tags: ["research", "sustainability"],
    roles: ["researcher", "mentor"],
    note: "Paused until exams are over",
    views: 41,
    age: 26,
  },
  {
    key: "shuttle",
    author: "nicha",
    title: "รถเวียนอยู่ไหน: เว็บเช็กรถรับส่งในมอ",
    summary: "ดูตำแหน่งรถเวียนแบบสด ไม่ต้องยืนรอกลางแดด ใช้งานจริงแล้ววันละ 400 คน",
    body: "เปิดใช้จริงมาหนึ่งเดือน ตอนนี้อยากเพิ่มการแจ้งเตือนเมื่อรถใกล้ถึงป้าย และทำให้หน้าเว็บอ่านง่ายขึ้นบนมือถือจอเล็ก",
    category: "startup",
    stage: "LAUNCHED",
    tags: ["web", "mobile", "iot"],
    roles: [{ role: "developer", filled: true }, "designer"],
    note: "ทีม 3 คน ขาดดีไซเนอร์",
    space: "startup-builders",
    cover: COVER.stadium,
    views: 301,
    age: 13,
  },
  {
    key: "sign-language",
    author: "lena",
    title: "Thai Sign Language meetup for beginners",
    summary: "A relaxed weekly table to practise Thai Sign Language with Deaf students and friends.",
    body: "Every Tuesday at the library cafe. No experience needed. We want a co-host and someone to make small practice cards.",
    category: "other",
    stage: "LAUNCHED",
    tags: ["community"],
    roles: ["teammate", "designer"],
    note: "One hour a week",
    views: 53,
    age: 15,
  },
  {
    key: "spam",
    author: "quickcash_bkk",
    title: "Earn 5,000 baht a day from your phone",
    summary: "No experience needed. Message me for the link and start today.",
    body: "Limited spots. Send a message to get the link and start earning today.",
    category: "other",
    stage: "IDEA",
    status: "REMOVED",
    tags: [],
    roles: [],
    note: "",
    views: 7,
    age: 8,
  },
];

export const REQUESTS: DemoRequest[] = [
  { project: "makers-week", from: "nicha", type: "JOIN", role: "developer", status: "PENDING", message: "I'd love to demo StudyBuddy at Makers Week and help with logistics.", age: 2 },
  { project: "makers-week", from: "win", type: "INTERESTED", status: "PENDING", message: "Matcha Cart could be a food booth. Happy to coordinate with the fair.", age: 2 },
  { project: "makers-week", from: "krit", type: "OFFER_HELP", status: "PENDING", message: "I can shoot a promo reel for the event.", age: 1 },
  { project: "makers-week", from: "ploy", type: "COLLABORATE", status: "ACCEPTED", message: "Want to design posters and wayfinding for the showcase.", age: 2 },
  { project: "studybuddy", from: "ploy", type: "OFFER_HELP", role: "designer", status: "ACCEPTED", message: "I can help with brand/UI for StudyBuddy's landing page.", age: 5 },
  { project: "neon-soi", from: "pim", type: "JOIN", role: "musician", status: "ACCEPTED", message: "I can write and record the closing track.", age: 7 },
  { project: "shuttle", from: "arjun", type: "JOIN", role: "developer", status: "ACCEPTED", message: "I can take over the tracking API.", age: 12 },
  { project: "podcast", from: "krit", type: "OFFER_HELP", role: "editor", status: "PENDING", message: "ช่วยตัดคลิปสั้นให้ได้ครับ สัปดาห์ละสองคลิป", age: 3 },
  { project: "board-game", from: "lena", type: "JOIN", role: "designer", status: "PENDING", message: "I'd love to illustrate the event cards.", age: 4 },
];

export const COMMENTS: DemoComment[] = [
  { key: "sb-1", project: "studybuddy", author: "krit", body: "This looks awesome - would love to help with sound if you ever do a promo video!", age: 5 },
  { key: "sb-2", project: "studybuddy", author: "nicha", body: "@krit yes please, we plan to film one after midterms.", replyTo: "sb-1", age: 4.8 },
  { key: "sb-3", project: "studybuddy", author: "beam", body: "รองรับสไลด์ภาษาไทยไหมครับ วิชาผมสอนไทยทั้งหมด", age: 3 },
  { key: "sb-4", project: "studybuddy", author: "nicha", body: "@beam รองรับแล้ว แต่ศัพท์เฉพาะยังมีเพี้ยนบ้าง มาช่วยลองได้เลย", replyTo: "sb-3", age: 2.9 },
  { key: "ns-1", project: "neon-soi", author: "lena", body: "The stills are beautiful. Which camera did you shoot on?", age: 8 },
  { key: "ns-2", project: "neon-soi", author: "krit", body: "@lena mostly a borrowed Blackmagic Pocket from the film club.", replyTo: "ns-1", age: 7.9 },
  { key: "mc-1", project: "matcha-cart", author: "tan", body: "Have you checked permits for Building A? I went through it for the thrift pop-up and can share the form.", age: 3 },
  { key: "mc-2", project: "matcha-cart", author: "win", body: "@tan that would save me a week. Sending you a message.", replyTo: "mc-1", age: 2.9 },
  { key: "pc-1", project: "podcast", author: "pim", body: "ตอนที่คุยกับพี่ที่เปิดร้านซ่อมกีตาร์ดีมาก รอซีซันสองเลย", age: 6 },
  { key: "bg-1", project: "board-game", author: "arjun", body: "Played it last Friday. The rain card is brutal, keep it.", age: 5 },
  { key: "st-1", project: "shuttle", author: "ploy", body: "ใช้ทุกเช้าเลย อยากให้มีวิดเจ็ตหน้าจอหลัก", age: 9 },
  { key: "mw-spam", project: "makers-week", author: "quickcash_bkk", body: "", removed: true, age: 2.5 },
  { key: "mw-offtopic", project: "makers-week", author: "nut_quiet", body: "ใครมีที่จอดรถว่างแถวตึก A บ้าง", age: 2 },
];

/** Who saved which post. */
export const INTERESTS: Record<string, ActorKey[]> = {
  studybuddy: ["krit", "ploy", "arjun", "beam", "tan"],
  "neon-soi": ["lena", "pim", "mai"],
  "open-portfolio": ["nicha", "win"],
  "matcha-cart": ["nicha", "tan", "lena", "mai"],
  "makers-week": ["nicha", "win", "ploy", "beam"],
  "bu-hack-team": ["ploy"],
  "acoustic-video": ["krit", "lena"],
  "thrift-popup": ["ploy", "win"],
  podcast: ["pim", "krit", "tan"],
  "board-game": ["arjun", "lena", "nicha"],
  "commute-research": ["nicha"],
  shuttle: ["ploy", "beam", "mai", "tan", "win"],
  "sign-language": ["mai"],
};
