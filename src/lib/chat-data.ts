export type Status = "online" | "idle" | "offline";

export type Member = {
  id: string;
  name: string;
  handle?: string;
  avatar?: string;
  color: string;
  status: Status;
  role?: "admin" | "member";
};

export type Reaction = {
  emoji: string;
  count: number;
};

export type Attachment =
  | { kind: "voice"; duration: string; src?: string }
  | { kind: "file"; name: string; meta: string };

export type Message = {
  id: string;
  author: string;
  color: string;
  avatar?: string;
  senderId?: string;
  mine?: boolean;
  time: string;
  createdAt?: string;
  body?: string;
  reply?: { author: string; body: string };
  attachment?: Attachment;
  reactions?: Reaction[];
};

export type Room = {
  id: string;
  name: string;
  topic: string;
  kind: "channel" | "dm";
  color?: string;
  avatar?: string;
  status?: Status;
  unread?: number;
  muted?: boolean;
  visibility?: "private" | "public";
  maxMembers?: number;
  slowMode?: number;
  announcementOnly?: boolean;
  messages: Message[];
};

export const members: Member[] = [
  { id: "ara", name: "ara", color: "#2f4858", status: "online" },
  { id: "bimo", name: "bimo", color: "#5a3b6b", status: "online" },
  { id: "naya", name: "naya", color: "#4b5d3a", status: "online" },
  { id: "raka", name: "raka", color: "#8a4b2f", status: "idle" },
  { id: "sasa", name: "sasa", color: "#3d5a80", status: "online" },
  { id: "dimas", name: "dimas", color: "#6b4b2f", status: "offline" },
];

export const rooms: Room[] = [
  {
    id: "umum",
    name: "umum",
    topic: "ngobrol bebas, jangan baper",
    kind: "channel",
    messages: [
      {
        id: "u1",
        author: "sasa",
        color: "#3d5a80",
        time: "19:02",
        body: "ada yang udah nyobain voice note di sini? jernih ga?",
        reactions: [{ emoji: "👀", count: 2 }],
      },
      {
        id: "u2",
        author: "dimas",
        color: "#6b4b2f",
        time: "19:05",
        body: "jernih, tapi suaraku tetep jelek. masalah hardware katanya",
      },
      {
        id: "u3",
        author: "ara",
        color: "#2f4858",
        time: "19:06",
        reply: { author: "dimas", body: "jernih, tapi suaraku tetep jelek" },
        body: "itu bukan hardware, itu skill issue",
        reactions: [
          { emoji: "😭", count: 4 },
          { emoji: "🔥", count: 1 },
        ],
      },
    ],
  },
  {
    id: "meme-lab",
    name: "meme-lab",
    topic: "posting meme, dilarang serius",
    kind: "channel",
    messages: [
      {
        id: "m1",
        author: "ara",
        color: "#2f4858",
        time: "20:12",
        body: "drop meme terbaik kalian. gue mulai:",
        reactions: [{ emoji: "🔥", count: 2 }],
      },
      {
        id: "m2",
        author: "bimo",
        color: "#5a3b6b",
        time: "20:14",
        reply: { author: "ara", body: "drop meme terbaik kalian. gue mulai:" },
        body: "ini receh tapi bikin gue ketawa 10 menit, jujurly",
        attachment: { kind: "file", name: "meme-receh.png", meta: "1.2 MB · PNG" },
        reactions: [{ emoji: "😭", count: 3 }],
      },
      {
        id: "m3",
        author: "naya",
        color: "#4b5d3a",
        time: "20:15",
        attachment: { kind: "voice", duration: "0:12" },
      },
      {
        id: "m4",
        author: "kamu",
        color: "#a83a14",
        mine: true,
        time: "20:17",
        body: "gue join room ini cuma buat ketawa, bukan buat direkrut",
        reactions: [{ emoji: "🤝", count: 1 }],
      },
    ],
  },
  {
    id: "musik",
    name: "musik",
    topic: "playlist bareng, no gatekeeping",
    kind: "channel",
    unread: 3,
    messages: [
      {
        id: "s1",
        author: "naya",
        color: "#4b5d3a",
        time: "18:20",
        body: "lagi loop EP-nya feball, sumpah dengerin sambil ngerjain apa aja jadi enak",
      },
      {
        id: "s2",
        author: "raka",
        color: "#8a4b2f",
        time: "18:24",
        body: "taruh di room playlist dong, biar bisa gue sontek",
        reactions: [{ emoji: "🤝", count: 2 }],
      },
    ],
  },
  {
    id: "random",
    name: "random",
    topic: "apa aja, asal jangan spam",
    kind: "channel",
    messages: [
      {
        id: "r1",
        author: "dimas",
        color: "#6b4b2f",
        time: "17:40",
        body: "pertanyaan serius: indomie goreng pakai telur atau nggak",
        reactions: [
          { emoji: "🍳", count: 5 },
          { emoji: "❌", count: 1 },
        ],
      },
      {
        id: "r2",
        author: "ara",
        color: "#2f4858",
        time: "17:41",
        body: "pakai telur. pertanyaan berikutnya",
      },
    ],
  },
  {
    id: "dm-ara",
    name: "ara",
    topic: "",
    kind: "dm",
    color: "#2f4858",
    status: "online",
    messages: [
      {
        id: "a1",
        author: "ara",
        color: "#2f4858",
        time: "16:02",
        body: "jadi weekend ini jadi ngopi?",
      },
      {
        id: "a2",
        author: "kamu",
        color: "#a83a14",
        mine: true,
        time: "16:03",
        body: "jadi dong. jam 4 ya, tempat biasa",
      },
      {
        id: "a3",
        author: "ara",
        color: "#2f4858",
        time: "16:03",
        body: "sip. gue bawa laptop, sekalian gue tunjukin yapping",
      },
    ],
  },
  {
    id: "dm-bimo",
    name: "bimo",
    topic: "",
    kind: "dm",
    color: "#5a3b6b",
    status: "online",
    messages: [
      {
        id: "b1",
        author: "bimo",
        color: "#5a3b6b",
        time: "14:11",
        body: "file meme tadi gue kirim ulang ya, yang di grup kehapus",
        attachment: { kind: "file", name: "meme-receh.png", meta: "1.2 MB · PNG" },
      },
    ],
  },
  {
    id: "dm-naya",
    name: "naya",
    topic: "",
    kind: "dm",
    color: "#4b5d3a",
    status: "idle",
    messages: [
      {
        id: "n1",
        author: "naya",
        color: "#4b5d3a",
        time: "11:30",
        body: "playlist yang kemarin gue kirim udah kamu dengerin?",
      },
    ],
  },
];
