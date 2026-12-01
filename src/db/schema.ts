import {
  boolean,
  unique,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export type Question = {
  key?: string;
  label: string;
  type: "pick" | "range";
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
};

export type PlayStep = {
  exitLine?: string;
  question: string;
  result: string;
  line: string;
};

export const formats = pgTable("formats", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  questions: jsonb("questions").$type<Question[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const questionOptions = pgTable("question_options", {
  id: uuid("id").primaryKey().defaultRandom(),
  formatId: text("format_id").notNull().references(() => formats.id),
  questionKey: text("question_key").notNull(),
  value: text("value").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, t => [unique().on(t.formatId, t.questionKey, t.value)]);

export const plays = pgTable(
  "plays",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formatId: text("format_id")
      .notNull()
      .references(() => formats.id),
    nickname: text("nickname").notNull(),
    steps: jsonb("steps").$type<PlayStep[]>().notNull(),
    likeCount: integer("like_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("plays_like_created_idx").on(t.likeCount.desc(), t.createdAt.desc()),
    index("plays_created_idx").on(t.createdAt.desc()),
  ],
);

export const likes = pgTable(
  "likes",
  {
    playId: uuid("play_id")
      .notNull()
      .references(() => plays.id, { onDelete: "cascade" }),
    voterId: text("voter_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.playId, t.voterId] })],
);
