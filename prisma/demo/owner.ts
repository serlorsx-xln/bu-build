import type { NotificationType } from "@prisma/client";
import { COVER, type DemoComment, type DemoProject, type DemoRequest, type DemoSpace } from "./content";
import type { PersonKey } from "./people";

/**
 * Everything the owner account needs so that every screen has something real
 * to show: posts in each stage and status, requests both ways in each status,
 * threads, chats, notifications, spaces and saved posts.
 */

/** Only fills fields the owner has left empty. */
export const OWNER_PROFILE = {
  headline: "Product builder, always shipping something with friends",
  bio: "ชอบเปลี่ยนไอเดียเล็กๆ ให้เป็นของที่คนใช้จริง ตอนนี้ทำแอปสั่งข้าวในมอกับหนังสั้นหนึ่งเรื่อง คุยได้ทั้งไทยและอังกฤษ",
  skills: ["developer", "producer", "Next.js", "Figma", "Product"],
  interests: ["Startups", "Film", "Design", "Events"],
  faculty: "School of ICT",
  major: "Computer Science",
  year: 3,
  lookingFor: "A marketer for BU Eats and a sound person for a short film.",
  links: { website: "https://www.bu.ac.th" },
  bannerUrl: COVER.c2,
};

export const OWNER_SPACES: DemoSpace[] = [
  {
    slug: "bu-eats-team",
    name: "BU Eats Team",
    description: "ห้องทำงานของทีม BU Eats เห็นเฉพาะคนในทีม",
    isPrivate: true,
    age: 20,
    members: { owner: "OWNER", arjun: "ADMIN", ploy: "MEMBER" },
  },
  {
    slug: "weekend-makers",
    name: "Weekend Makers",
    description: "Small projects finished in a weekend. Post on Friday, show on Sunday.",
    icon: COVER.electronics,
    banner: COVER.campus,
    age: 33,
    members: { owner: "OWNER", nicha: "ADMIN", beam: "MEMBER", lena: "MEMBER", tan: "MEMBER", mai: "MEMBER" },
  },
];

export const OWNER_PROJECTS: DemoProject[] = [
  {
    key: "owner-bu-eats",
    author: "owner",
    title: "BU Eats: สั่งข้าวในมอ ไม่ต้องต่อคิว",
    summary: "สั่งล่วงหน้าจากโรงอาหาร จ่ายผ่าน QR แล้วเดินไปรับตอนอาหารเสร็จ ทดลองกับ 6 ร้านแล้ว",
    body: "ช่วงเที่ยงคิวโรงอาหารยาวเกิน 20 นาที BU Eats ให้สั่งก่อนแล้วเดินไปรับเมื่อเสร็จ\n\nตอนนี้ถึงไหนแล้ว:\n\n- ร้านทดลอง 6 ร้าน เฉลี่ยวันละ 80 ออเดอร์\n- จ่ายผ่าน QR ได้แล้ว\n- หน้าร้านใช้แท็บเล็ตเครื่องเดียว\n\nสิ่งที่ขาดคือคนทำการตลาดที่ลงพื้นที่คุยกับร้านได้ และดีไซเนอร์ที่ช่วยทำหน้าสั่งให้เร็วขึ้น",
    category: "startup",
    stage: "BUILDING",
    tags: ["mobile", "fintech", "streetfood"],
    roles: [{ role: "developer", filled: true }, "designer", "marketer"],
    note: "ทีม 3 คน สัปดาห์ละ 6 ชั่วโมง",
    contact: "ทักในแอปได้เลย",
    space: "startup-builders",
    cover: COVER.market,
    gallery: [COVER.market, COVER.matcha, COVER.coding],
    views: 287,
    age: 5,
    featured: true,
  },
  {
    key: "owner-short-film",
    author: "owner",
    title: "Last Bus to Rangsit: a short film",
    summary: "Two strangers, the last bus home, twelve minutes. Shooting over three nights in January.",
    body: "The script is locked and we have a bus. We need two actors who can improvise in Thai, and someone who cares about sound.\n\nShoot dates: three Friday nights in January, 20:00 to 02:00. Food and transport covered.",
    category: "film",
    stage: "PLANNING",
    tags: ["shortfilm", "indie"],
    roles: ["actor", "musician", "editor"],
    note: "Three shoot nights in January",
    contact: "In-app message",
    space: "bu-film-club",
    views: 132,
    age: 9,
  },
  {
    key: "owner-hackathon",
    author: "owner",
    title: "Smart Campus Hackathon: forming a team of four",
    summary: "Looking for a designer and a strong presenter. The theme is energy use in campus buildings.",
    body: "I bring product and frontend. Ideally we meet twice before the event and go in with a tested idea. First-timers welcome.",
    category: "tech",
    stage: "IDEA",
    tags: ["hackathon", "competition", "iot"],
    roles: ["designer", "researcher"],
    note: "Team of 4, event in February",
    views: 46,
    age: 1,
  },
  {
    key: "owner-rewear",
    author: "owner",
    title: "Rewear: ซ่อมเสื้อผ้าแทนซื้อใหม่",
    summary: "จุดรับซ่อมเสื้อผ้าในมอโดยนักศึกษาแฟชั่น ซ่อมไปแล้ว 140 ชิ้นในสองเดือน",
    body: "เปิดทุกวันพุธใต้ตึก C2 รับซ่อมกระดุม ซิป และปะชุน รายได้แบ่งให้คนซ่อมทั้งหมด อยากได้คนช่วยถ่ายรูปก่อนและหลังซ่อม",
    category: "design",
    stage: "LAUNCHED",
    tags: ["sustainability", "branding"],
    roles: ["photographer"],
    note: "ทุกวันพุธ 2 ชั่วโมง",
    cover: COVER.sewing,
    views: 158,
    age: 14,
  },
  {
    key: "owner-vinyl-night",
    author: "owner",
    title: "Vinyl Night: monthly listening party",
    summary: "Bring a record, tell its story. From 12 people in September to 90 last month.",
    body: "We outgrew the cafe. The next step is a bigger room, a small sponsor and a rota of hosts so it can run without me.",
    category: "events",
    stage: "SCALING",
    tags: ["lofi", "photography"],
    roles: ["producer", "marketer"],
    note: "One evening a month",
    space: "weekend-makers",
    cover: COVER.vinyl,
    views: 119,
    age: 19,
  },
  {
    key: "owner-air-sensor",
    author: "owner",
    title: "เซนเซอร์ฝุ่น PM2.5 ราคา 300 บาท",
    summary: "วางเซนเซอร์ 8 จุดทั่วมอเพื่อดูว่าห้องไหนอากาศดีที่สุด พักไว้รอฤดูฝุ่น",
    body: "วงจรใช้งานได้แล้ว ค่าคลาดเคลื่อนไม่เกิน 10% เทียบกับเครื่องมาตรฐาน จะกลับมาทำต่อเดือนมกราคม",
    category: "research",
    stage: "PAUSED",
    tags: ["hardware", "iot", "research"],
    roles: ["researcher"],
    note: "พักไว้ถึงมกราคม",
    cover: COVER.electronics,
    views: 72,
    age: 31,
  },
  {
    key: "owner-team-board",
    author: "owner",
    title: "BU Eats: งานในทีมเดือนนี้",
    summary: "รายการงานของทีม BU Eats สำหรับเดือนนี้ เห็นเฉพาะคนในห้องทีม",
    body: "- เปิดร้านใหม่ 4 ร้าน\n- ลดเวลาเปิดแอปให้ต่ำกว่า 2 วินาที\n- ทำใบปลิวสำหรับสัปดาห์เปิดเทอม",
    category: "business",
    stage: "BUILDING",
    tags: ["mobile"],
    roles: [],
    note: "เฉพาะคนในทีม",
    space: "bu-eats-team",
    views: 18,
    age: 3,
  },
  {
    key: "owner-empty-rooms",
    author: "owner",
    title: "Empty Rooms: find a free classroom to study in",
    summary: "A map of classrooms that are free right now. Draft, still checking where the timetable data comes from.",
    body: "Notes so far: the timetable is public but the format changes every semester. Need to talk to the registrar first.",
    category: "tech",
    stage: "IDEA",
    status: "DRAFT",
    tags: ["web"],
    roles: ["developer"],
    note: "Not ready to share",
    views: 0,
    age: 2,
  },
  {
    key: "owner-open-house",
    author: "owner",
    title: "Open House 2025: student guide booth",
    summary: "The student-run guide booth for Open House 2025. Finished, thanks to all 24 volunteers.",
    body: "We guided more than 1,100 visitors over two days. The checklist and floor plan are here for next year's team.",
    category: "events",
    stage: "LAUNCHED",
    status: "ARCHIVED",
    tags: ["community"],
    roles: [{ role: "teammate", filled: true }],
    note: "Finished",
    cover: COVER.stadium,
    views: 204,
    age: 58,
  },
];

export const OWNER_REQUESTS: DemoRequest[] = [
  // Incoming
  { project: "owner-bu-eats", from: "ploy", type: "JOIN", role: "designer", status: "PENDING", message: "ลองใช้แล้วชอบมาก หน้าเลือกเมนูน่าจะลดได้เหลือสองขั้นตอน เดี๋ยวส่งตัวอย่างให้ดู", age: 0.1 },
  { project: "owner-bu-eats", from: "tan", type: "OFFER_HELP", role: "marketer", status: "PENDING", message: "I know most of the canteen vendors from the thrift pop-up. Happy to introduce you.", age: 0.6 },
  { project: "owner-bu-eats", from: "arjun", type: "JOIN", role: "developer", status: "ACCEPTED", message: "I can own the order API and payments.", age: 4 },
  { project: "owner-bu-eats", from: "win", type: "COLLABORATE", status: "PENDING", message: "Matcha Cart as the first drinks vendor?", age: 1.2 },
  { project: "owner-short-film", from: "krit", type: "OFFER_HELP", role: "editor", status: "ACCEPTED", message: "ตัดให้ได้ครับ ขอเริ่มหลังส่งงาน Neon Soi", age: 7 },
  { project: "owner-short-film", from: "pim", type: "JOIN", role: "musician", status: "PENDING", message: "I have a slow piano piece that could fit the last scene.", age: 1.8 },
  { project: "owner-short-film", from: "beam", type: "JOIN", role: "actor", status: "DECLINED", message: "ไม่เคยแสดงแต่อยากลองครับ", age: 6 },
  { project: "owner-hackathon", from: "lena", type: "JOIN", role: "designer", status: "PENDING", message: "Count me in. I can also do the pitch deck.", age: 0.4 },
  { project: "owner-rewear", from: "mai", type: "OFFER_HELP", role: "photographer", status: "WITHDRAWN", message: "ช่วยถ่ายรูปได้วันพุธค่ะ", age: 11 },
  // Outgoing
  { project: "studybuddy", from: "owner", type: "JOIN", role: "developer", status: "PENDING", message: "I can help with the quiz flow, I built something similar last year.", age: 2 },
  { project: "podcast", from: "owner", type: "COLLABORATE", status: "ACCEPTED", message: "อยากชวนคุยเรื่องทำ BU Eats ในรายการ", age: 6 },
  { project: "matcha-cart", from: "owner", type: "OFFER_HELP", status: "DECLINED", message: "I can set up online ordering for the cart.", age: 3 },
  { project: "board-game", from: "owner", type: "JOIN", role: "tester", status: "WITHDRAWN", message: "ว่างวันศุกร์ มาช่วยทดสอบได้", age: 5 },
  { project: "makers-week", from: "owner", type: "JOIN", role: "teammate", status: "PENDING", message: "I'd like to run a BU Eats demo table.", age: 1.5 },
];

export const OWNER_COMMENTS: DemoComment[] = [
  { key: "o-eats-1", project: "owner-bu-eats", author: "nicha", body: "How do you handle a vendor who runs out of a dish after someone paid?", age: 4 },
  { key: "o-eats-2", project: "owner-bu-eats", author: "owner", body: "@nicha the vendor marks it sold out and the refund goes back the same day. It happened four times so far.", replyTo: "o-eats-1", age: 3.9 },
  { key: "o-eats-3", project: "owner-bu-eats", author: "beam", body: "ใช้ทุกวันเลยครับ อยากให้จำเมนูที่สั่งบ่อยไว้", age: 1 },
  { key: "o-eats-4", project: "owner-bu-eats", author: "nicha", body: "", replyTo: "o-eats-1", removed: true, age: 3.5 },
  { key: "o-film-1", project: "owner-short-film", author: "lena", body: "Is the bus moving while you shoot? I have a gimbal you can borrow.", age: 5 },
  { key: "o-film-2", project: "owner-short-film", author: "owner", body: "@lena parked, but we rock it by hand. Yes to the gimbal!", replyTo: "o-film-1", age: 4.9 },
  { key: "o-film-3", project: "owner-short-film", author: "krit", body: "Friday nights work for me.", age: 4 },
  { key: "o-rewear-1", project: "owner-rewear", author: "ploy", body: "ซิปกระเป๋าซ่อมได้ไหมคะ", age: 9 },
  { key: "o-rewear-2", project: "owner-rewear", author: "owner", body: "@ploy ได้เลย เอามาวันพุธนี้", replyTo: "o-rewear-1", age: 8.8 },
  { key: "o-vinyl-1", project: "owner-vinyl-night", author: "pim", body: "The February showcase room holds 150. Want to share the booking?", age: 6 },
  // The owner commenting on other people's posts
  { key: "o-out-1", project: "podcast", author: "owner", body: "เสียงตอนล่าสุดดีขึ้นเยอะ ใช้ไมค์อะไรอยู่", age: 5 },
  { key: "o-out-2", project: "podcast", author: "mai", body: "ยืมจากห้องสตูดิโอของคณะ เดี๋ยวส่งชื่อรุ่นให้", replyTo: "o-out-1", age: 4.7 },
  { key: "o-out-3", project: "shuttle", author: "owner", body: "The arrival alert would save me every morning. Can I help test it?", age: 2 },
  { key: "o-out-4", project: "shuttle", author: "nicha", body: "Yes! I'll add you to the test group this week.", replyTo: "o-out-3", age: 1.6 },
];

/** Demo people who saved the owner's posts. */
export const OWNER_POST_INTERESTS: Record<string, PersonKey[]> = {
  "owner-bu-eats": ["nicha", "ploy", "win", "tan", "beam", "mai"],
  "owner-short-film": ["krit", "lena", "pim"],
  "owner-hackathon": ["arjun"],
  "owner-rewear": ["ploy", "mai", "lena", "tan"],
  "owner-vinyl-night": ["pim", "krit"],
  "owner-air-sensor": ["arjun"],
};

/** Posts the owner saved. */
export const OWNER_SAVED = ["studybuddy", "neon-soi", "shuttle", "board-game", "sign-language"];

export interface DemoChat {
  with: PersonKey;
  /** Days ago the owner last opened the chat; null means never. */
  readAge: number | null;
  messages: { from: "me" | "them"; body: string; age: number }[];
}

export const OWNER_CHATS: DemoChat[] = [
  {
    with: "arjun",
    readAge: 0.15,
    messages: [
      { from: "me", body: "Welcome aboard \"BU Eats\" as Developer! I accepted your request. Let's use this chat to plan the next steps.", age: 4 },
      { from: "them", body: "Thanks! Read the repo last night. The order flow is clean, payments need retries.", age: 3.9 },
      { from: "me", body: "Agreed. We lost two orders on Monday because of that.", age: 3.88 },
      { from: "them", body: "I'll make the QR callback idempotent first, then add a retry queue.", age: 3.86 },
      { from: "me", body: "Perfect. Can we demo it to the vendors on Thursday?", age: 2.2 },
      { from: "them", body: "Yes, staging will be ready Wednesday evening.", age: 2.1 },
      { from: "me", body: "Booked the ICT lounge, 16:00.", age: 1.1 },
      { from: "them", body: "See you there. I'll bring the tablet.", age: 1 },
      { from: "me", body: "🙌", age: 0.2 },
    ],
  },
  {
    with: "ploy",
    readAge: 0.5,
    messages: [
      { from: "them", body: "สวัสดี เห็นโพสต์ BU Eats แล้วอยากช่วยเรื่องหน้าตาแอป", age: 0.8 },
      { from: "me", body: "ดีเลย ตอนนี้หน้าเลือกเมนูคนหลุดเยอะสุด", age: 0.7 },
      { from: "them", body: "ขอดูสถิติได้ไหม เดี๋ยวทำตัวอย่างให้สองแบบ", age: 0.09 },
      { from: "them", body: "แบบแรกเสร็จแล้ว ลดเหลือสองขั้นตอน", age: 0.03 },
    ],
  },
  {
    with: "krit",
    readAge: 2,
    messages: [
      { from: "me", body: "ตัดหนังให้จริงๆ นะ ขอบคุณมาก", age: 6.8 },
      { from: "them", body: "ได้เลย ส่งบทตัวล่าสุดมาก่อน จะได้คิดจังหวะไว้", age: 6.7 },
      { from: "me", body: "ส่งในเมลแล้ว ถ่ายศุกร์แรกของมกราคม", age: 6.5 },
      { from: "them", body: "รับทราบ เจอกันที่ท่ารถ", age: 6.4 },
    ],
  },
  {
    with: "lena",
    readAge: null,
    messages: [
      { from: "them", body: "Hi! I just sent a request for the hackathon team. Is there still a spot for a designer?", age: 0.38 },
    ],
  },
  {
    with: "mai",
    readAge: 5,
    messages: [
      { from: "them", body: "ยินดีต้อนรับสู่รายการ! ว่างอัดวันเสาร์นี้ไหม", age: 5.8 },
      { from: "me", body: "ว่างช่วงบ่าย ให้เตรียมอะไรไปบ้าง", age: 5.6 },
      { from: "them", body: "แค่เรื่องเล่าตอนที่เกือบเลิกทำสักเรื่องก็พอ", age: 5.5 },
    ],
  },
];

export interface DemoNotification {
  key: string;
  type: NotificationType;
  from: PersonKey | null;
  i18nKey: string;
  /** Where it links: a post, a chat with someone, or a space. */
  link: { project: string } | { chat: PersonKey } | { space: string };
  roles?: string;
  milestone?: "first_view" | "first_interest" | "first_request" | "views_10";
  read: boolean;
  age: number;
}

export const OWNER_NOTIFICATIONS: DemoNotification[] = [
  { key: "msg-ploy", type: "NEW_MESSAGE", from: "ploy", i18nKey: "sentMessage", link: { chat: "ploy" }, read: false, age: 0.03 },
  { key: "req-ploy", type: "COLLAB_REQUEST", from: "ploy", i18nKey: "collabJoin", link: { project: "owner-bu-eats" }, read: false, age: 0.1 },
  { key: "msg-lena", type: "NEW_MESSAGE", from: "lena", i18nKey: "sentMessage", link: { chat: "lena" }, read: false, age: 0.38 },
  { key: "req-lena", type: "COLLAB_REQUEST", from: "lena", i18nKey: "collabJoin", link: { project: "owner-hackathon" }, read: false, age: 0.4 },
  { key: "req-tan", type: "COLLAB_REQUEST", from: "tan", i18nKey: "collabOfferHelp", link: { project: "owner-bu-eats" }, read: false, age: 0.6 },
  { key: "comment-beam", type: "NEW_COMMENT", from: "beam", i18nKey: "commentedOn", link: { project: "owner-bu-eats" }, read: false, age: 1 },
  { key: "req-win", type: "COLLAB_REQUEST", from: "win", i18nKey: "collabCollaborate", link: { project: "owner-bu-eats" }, read: true, age: 1.2 },
  { key: "match-arjun", type: "PROJECT_MATCH", from: "arjun", i18nKey: "sharedProjectMatch", link: { project: "bu-hack-team" }, roles: "designer, marketer", read: true, age: 1 },
  { key: "reply-nicha", type: "COMMENT_REPLY", from: "nicha", i18nKey: "repliedToComment", link: { project: "shuttle" }, read: true, age: 1.6 },
  { key: "declined-win", type: "REQUEST_DECLINED", from: "win", i18nKey: "requestDeclined", link: { project: "matcha-cart" }, read: true, age: 2.5 },
  { key: "saved-mai", type: "PROJECT_TRENDING", from: "mai", i18nKey: "interestIn", link: { project: "owner-rewear" }, read: true, age: 3 },
  { key: "views-eats", type: "PROJECT_ENGAGEMENT", from: null, i18nKey: "engagementViews10", link: { project: "owner-bu-eats" }, milestone: "views_10", read: true, age: 4 },
  { key: "accepted-mai", type: "REQUEST_ACCEPTED", from: "mai", i18nKey: "requestAccepted", link: { project: "podcast" }, read: true, age: 5.8 },
  { key: "invite-krit", type: "SPACE_INVITE", from: "krit", i18nKey: "spaceInvite", link: { space: "bu-film-club" }, read: true, age: 12 },
  { key: "match-tan", type: "PROJECT_MATCH", from: "tan", i18nKey: "sharedProjectMatchNoRoles", link: { project: "thrift-popup" }, read: true, age: 8 },
  { key: "first-interest", type: "PROJECT_ENGAGEMENT", from: null, i18nKey: "engagementFirstInterest", link: { project: "owner-short-film" }, milestone: "first_interest", read: true, age: 8.5 },
  { key: "first-request", type: "PROJECT_ENGAGEMENT", from: null, i18nKey: "engagementFirstRequest", link: { project: "owner-short-film" }, milestone: "first_request", read: true, age: 7 },
  { key: "first-view", type: "PROJECT_ENGAGEMENT", from: null, i18nKey: "engagementFirstView", link: { project: "owner-rewear" }, milestone: "first_view", read: true, age: 13.9 },
];
