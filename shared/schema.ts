import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const authors = pgTable("authors", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  middleName: text("middle_name"),
  extra: text("extra"),
  comments: text("comments"),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
});

export const series = pgTable("series", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  notes: text("notes"),
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  isbn: text("isbn"),
  publicationDate: text("publication_date"),
  description: text("description"),
  location: text("location"),
  type: text("type").default("Full Size").notNull(),
  workId: integer("work_id").references(() => works.id).notNull(),
});

export const works = pgTable("works", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  copyrightDate: text("copyright_date"),
  seriesId: integer("series_id").references(() => series.id),
  seriesPosition: integer("series_position"),
});

export const workAuthors = pgTable("work_authors", {
  id: serial("id").primaryKey(),
  workId: integer("work_id").references(() => works.id).notNull(),
  authorId: integer("author_id").references(() => authors.id).notNull(),
});

export const readingSessions = pgTable("reading_sessions", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  progress: integer("progress").default(0), // pages read or percentage
  totalPages: integer("total_pages"),
  notes: text("notes"),
  isCompleted: boolean("is_completed").default(false),
});

// Insert schemas
export const insertAuthorSchema = createInsertSchema(authors).omit({
  id: true,
}).extend({
  firstName: z.string().min(1, "First name is required").max(30, "First name must be 30 characters or less"),
  lastName: z.string().min(1, "Last name is required").max(30, "Last name must be 30 characters or less"),
  middleName: z.string().max(30, "Middle name must be 30 characters or less").optional(),
  extra: z.string().max(30, "Extra must be 30 characters or less").optional(),
  comments: z.string().optional(),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertSeriesSchema = createInsertSchema(series).omit({
  id: true,
});

export const bookTypes = [
  "Folio",
  "Leather", 
  "Full Size",
  "Paperback",
  "Oversize",
  "Audible",
  "E-Book",
  "Other"
] as const;

export const insertBookSchema = createInsertSchema(books).omit({
  id: true,
}).extend({
  type: z.enum(bookTypes).default("Full Size"),
  publicationDate: z.string().optional().refine((val) => {
    if (!val || val === "") return true; // Allow empty
    return /^\d{4}$/.test(val); // Must be exactly 4 digits
  }, "Publication date must be a 4-digit year (e.g., 2024)"),
  location: z.string().max(80, "Location must be 80 characters or less").optional(),
});

export const insertWorkSchema = createInsertSchema(works).omit({
  id: true,
});

export const insertReadingSessionSchema = createInsertSchema(readingSessions).omit({
  id: true,
});

// Types
export type Author = typeof authors.$inferSelect;
export type InsertAuthor = z.infer<typeof insertAuthorSchema>;

// Helper function to format author name
export function formatAuthorName(author: Author): string {
  const parts = [author.firstName];
  if (author.middleName) parts.push(author.middleName);
  parts.push(author.lastName);
  if (author.extra) parts.push(author.extra);
  return parts.join(' ');
}

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Series = typeof series.$inferSelect;
export type InsertSeries = z.infer<typeof insertSeriesSchema>;

export type Book = typeof books.$inferSelect;
export type InsertBook = z.infer<typeof insertBookSchema>;

export type Work = typeof works.$inferSelect;
export type InsertWork = z.infer<typeof insertWorkSchema>;

export type ReadingSession = typeof readingSessions.$inferSelect;
export type InsertReadingSession = z.infer<typeof insertReadingSessionSchema>;

// Extended types for joins
export type BookWithDetails = Book & {
  work?: WorkWithDetails;
};

export type WorkWithDetails = Work & {
  category?: Category;
  authors?: Author[];
  series?: Series;
};

export type ReadingSessionWithDetails = ReadingSession & {
  book?: BookWithDetails;
};

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
