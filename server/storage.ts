import { 
  users, 
  authors, 
  categories, 
  series,
  books,
  works,
  workAuthors,
  readingSessions,
  type User, 
  type InsertUser,
  type Author,
  type InsertAuthor,
  formatAuthorName,
  type Category,
  type InsertCategory,
  type Series,
  type InsertSeries,
  type Book,
  type InsertBook,
  type BookWithDetails,
  type Work,
  type InsertWork,
  type WorkWithDetails,
  type ReadingSession,
  type InsertReadingSession,
  type ReadingSessionWithDetails
} from "@shared/schema";
import { db } from "./db";
import { eq, and, ne, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Author methods
  getAuthors(): Promise<Author[]>;
  getAuthor(id: number): Promise<Author | undefined>;
  searchAuthorsByLastName(lastNamePrefix: string): Promise<Author[]>;
  createAuthor(author: InsertAuthor): Promise<Author>;
  updateAuthor(id: number, author: Partial<InsertAuthor>): Promise<Author | undefined>;
  deleteAuthor(id: number): Promise<boolean>;

  // Category methods
  getCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;

  // Series methods
  getSeries(): Promise<Series[]>;
  getSeriesById(id: number): Promise<Series | undefined>;
  createSeries(series: InsertSeries): Promise<Series>;
  updateSeries(id: number, series: Partial<InsertSeries>): Promise<Series | undefined>;
  deleteSeries(id: number): Promise<boolean>;

  // Book methods
  getBooks(): Promise<BookWithDetails[]>;
  getBook(id: number): Promise<BookWithDetails | undefined>;
  getBooksByWork(workId: number): Promise<Book[]>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: number, book: Partial<InsertBook>): Promise<Book | undefined>;
  deleteBook(id: number): Promise<boolean>;
  searchBooks(query: string): Promise<BookWithDetails[]>;
  searchBooksByWorkTitle(titlePrefix: string): Promise<BookWithDetails[]>;

  // Work methods
  getWorks(): Promise<WorkWithDetails[]>;
  getWork(id: number): Promise<WorkWithDetails | undefined>;
  getWorksByAuthor(authorId: number): Promise<WorkWithDetails[]>;
  searchWorksByTitle(titlePrefix: string): Promise<WorkWithDetails[]>;
  createWork(work: InsertWork, authorIds: number[]): Promise<Work>;
  updateWork(id: number, work: Partial<InsertWork>, authorIds?: number[]): Promise<Work | undefined>;
  deleteWork(id: number): Promise<boolean>;

  // Reading session methods
  getReadingSessions(): Promise<ReadingSessionWithDetails[]>;
  getReadingSession(id: number): Promise<ReadingSessionWithDetails | undefined>;
  getReadingSessionsByBook(bookId: number): Promise<ReadingSessionWithDetails[]>;
  createReadingSession(session: InsertReadingSession): Promise<ReadingSession>;
  updateReadingSession(id: number, session: Partial<InsertReadingSession>): Promise<ReadingSession | undefined>;
  deleteReadingSession(id: number): Promise<boolean>;
  getCurrentReadingSessions(): Promise<ReadingSessionWithDetails[]>;

  // Statistics methods
  getStats(): Promise<{
    totalBooks: number;
    totalAuthors: number;
    currentlyReading: number;
    booksRead: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private authors: Map<number, Author>;
  private categories: Map<number, Category>;
  private series: Map<number, Series>;
  private books: Map<number, Book>;
  private works: Map<number, Work>;
  private workAuthorRelations: Map<number, number[]>; // workId -> authorIds
  private readingSessions: Map<number, ReadingSession>;
  private currentId: { users: number; authors: number; categories: number; series: number; books: number; works: number; sessions: number };

  constructor() {
    this.users = new Map();
    this.authors = new Map();
    this.categories = new Map();
    this.series = new Map();
    this.books = new Map();
    this.works = new Map();
    this.workAuthorRelations = new Map();
    this.readingSessions = new Map();
    this.currentId = { users: 1, authors: 1, categories: 1, series: 1, books: 1, works: 1, sessions: 1 };

    // Initialize with some default data
    this.initializeData();
  }

  private initializeData() {
    // Create default categories
    const fiction = this.createCategory({ name: "Fiction", description: "Literary fiction and novels" });
    const nonFiction = this.createCategory({ name: "Non-Fiction", description: "Factual and educational books" });
    const technology = this.createCategory({ name: "Technology", description: "Programming and technical books" });
    const business = this.createCategory({ name: "Business", description: "Business and entrepreneurship" });
    const scienceFiction = this.createCategory({ name: "Science Fiction", description: "Science fiction and fantasy" });

    // Create default authors
    const author1 = this.createAuthor({ firstName: "Harper", lastName: "Lee", middleName: "", extra: "", comments: "American novelist known for To Kill a Mockingbird" });
    const author2 = this.createAuthor({ firstName: "Eric", lastName: "Ries", middleName: "", extra: "", comments: "Entrepreneur and author of The Lean Startup" });
    const author3 = this.createAuthor({ firstName: "Robert", lastName: "Martin", middleName: "C.", extra: "", comments: "Software engineer and author of Clean Code" });
    const author4 = this.createAuthor({ firstName: "Frank", lastName: "Herbert", middleName: "", extra: "", comments: "Science fiction author best known for Dune" });
    const author5 = this.createAuthor({ firstName: "James", lastName: "Clear", middleName: "", extra: "", comments: "Author and speaker focused on habits and decision making" });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Author methods
  async getAuthors(): Promise<Author[]> {
    return Array.from(this.authors.values());
  }

  async getAuthor(id: number): Promise<Author | undefined> {
    return this.authors.get(id);
  }

  async createAuthor(insertAuthor: InsertAuthor): Promise<Author> {
    const id = this.currentId.authors++;
    const author: Author = { 
      id,
      firstName: insertAuthor.firstName,
      lastName: insertAuthor.lastName,
      middleName: insertAuthor.middleName || null,
      extra: insertAuthor.extra || null,
      comments: insertAuthor.comments || null
    };
    this.authors.set(id, author);
    return author;
  }

  async updateAuthor(id: number, updates: Partial<InsertAuthor>): Promise<Author | undefined> {
    const author = this.authors.get(id);
    if (!author) return undefined;
    
    const updatedAuthor = { ...author, ...updates };
    this.authors.set(id, updatedAuthor);
    return updatedAuthor;
  }

  async searchAuthorsByLastName(lastNamePrefix: string): Promise<Author[]> {
    const allAuthors = Array.from(this.authors.values());
    return allAuthors.filter(author => 
      author.lastName.toLowerCase().startsWith(lastNamePrefix.toLowerCase())
    );
  }

  async deleteAuthor(id: number): Promise<boolean> {
    return this.authors.delete(id);
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.currentId.categories++;
    const category: Category = { 
      ...insertCategory, 
      id,
      description: insertCategory.description || null
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: number, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...updates };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Series methods
  async getSeries(): Promise<Series[]> {
    return Array.from(this.series.values());
  }

  async getSeriesById(id: number): Promise<Series | undefined> {
    return this.series.get(id);
  }

  async createSeries(insertSeries: InsertSeries): Promise<Series> {
    const id = this.currentId.series++;
    const series: Series = { 
      ...insertSeries, 
      id,
      notes: insertSeries.notes || null
    };
    this.series.set(id, series);
    return series;
  }

  async updateSeries(id: number, updates: Partial<InsertSeries>): Promise<Series | undefined> {
    const series = this.series.get(id);
    if (!series) return undefined;
    
    const updatedSeries = { ...series, ...updates };
    this.series.set(id, updatedSeries);
    return updatedSeries;
  }

  async deleteSeries(id: number): Promise<boolean> {
    return this.series.delete(id);
  }

  // Book methods
  async getBooks(): Promise<BookWithDetails[]> {
    const books = Array.from(this.books.values());
    const result: BookWithDetails[] = [];
    
    for (const book of books) {
      const work = await this.getWork(book.workId);
      result.push({
        ...book,
        work,
      });
    }
    
    return result;
  }

  async getBook(id: number): Promise<BookWithDetails | undefined> {
    const book = this.books.get(id);
    if (!book) return undefined;

    const work = await this.getWork(book.workId);
    return {
      ...book,
      work,
    };
  }

  async getBooksByWork(workId: number): Promise<Book[]> {
    const books = Array.from(this.books.values());
    return books.filter(book => book.workId === workId);
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const id = this.currentId.books++;
    const book: Book = { 
      ...insertBook, 
      id,
      description: insertBook.description || null,
      isbn: insertBook.isbn || null,
      publicationDate: insertBook.publicationDate || null,
      location: insertBook.location || null,
    };
    this.books.set(id, book);
    return book;
  }

  async updateBook(id: number, updates: Partial<InsertBook>): Promise<Book | undefined> {
    const book = this.books.get(id);
    if (!book) return undefined;
    
    const updatedBook = { ...book, ...updates };
    this.books.set(id, updatedBook);
    return updatedBook;
  }

  async deleteBook(id: number): Promise<boolean> {
    return this.books.delete(id);
  }

  async searchBooks(query: string): Promise<BookWithDetails[]> {
    const books = await this.getBooks();
    const lowercaseQuery = query.toLowerCase();
    
    return books.filter(book => {
      
      // Search by ISBN
      if (book.isbn?.toLowerCase().includes(lowercaseQuery)) return true;
      
      // Search by work details
      if (book.work) {
        // Search by work title
        if (book.work.title.toLowerCase().includes(lowercaseQuery)) return true;
        
        // Search by authors
        if (book.work.authors?.some(author => 
          formatAuthorName(author).toLowerCase().includes(lowercaseQuery)
        )) return true;
        
        // Search by category
        if (book.work.category?.name.toLowerCase().includes(lowercaseQuery)) return true;
      }
      
      return false;
    });
  }

  async searchBooksByWorkTitle(titlePrefix: string): Promise<BookWithDetails[]> {
    const books = await this.getBooks();
    return books.filter(book => 
      book.work?.title.toLowerCase().startsWith(titlePrefix.toLowerCase())
    );
  }

  // Reading session methods
  async getReadingSessions(): Promise<ReadingSessionWithDetails[]> {
    const sessions = Array.from(this.readingSessions.values());
    const books = await this.getBooks();
    
    return sessions.map(session => ({
      ...session,
      book: books.find(book => book.id === session.bookId),
    }));
  }

  async getReadingSession(id: number): Promise<ReadingSessionWithDetails | undefined> {
    const session = this.readingSessions.get(id);
    if (!session) return undefined;

    const book = await this.getBook(session.bookId);
    return {
      ...session,
      book,
    };
  }

  async getReadingSessionsByBook(bookId: number): Promise<ReadingSessionWithDetails[]> {
    const sessions = await this.getReadingSessions();
    return sessions.filter(session => session.bookId === bookId);
  }

  async createReadingSession(insertSession: InsertReadingSession): Promise<ReadingSession> {
    const id = this.currentId.sessions++;
    const session: ReadingSession = { 
      ...insertSession, 
      id,
      endDate: insertSession.endDate || null,
      progress: insertSession.progress || null,
      totalPages: insertSession.totalPages || null,
      notes: insertSession.notes || null,
      isCompleted: insertSession.isCompleted || null
    };
    this.readingSessions.set(id, session);
    return session;
  }

  async updateReadingSession(id: number, updates: Partial<InsertReadingSession>): Promise<ReadingSession | undefined> {
    const session = this.readingSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.readingSessions.set(id, updatedSession);
    return updatedSession;
  }

  async deleteReadingSession(id: number): Promise<boolean> {
    return this.readingSessions.delete(id);
  }

  async getCurrentReadingSessions(): Promise<ReadingSessionWithDetails[]> {
    const sessions = await this.getReadingSessions();
    return sessions.filter(session => !session.isCompleted);
  }

  // Work methods
  async getWorks(): Promise<WorkWithDetails[]> {
    const works = Array.from(this.works.values());
    const categories = await this.getCategories();
    const authors = await this.getAuthors();
    
    return works.map(work => {
      const authorIds = this.workAuthorRelations.get(work.id) || [];
      const workAuthors = authors.filter(author => authorIds.includes(author.id));
      
      return {
        ...work,
        category: categories.find(category => category.id === work.categoryId),
        authors: workAuthors,
      };
    });
  }

  async getWork(id: number): Promise<WorkWithDetails | undefined> {
    const work = this.works.get(id);
    if (!work) return undefined;

    const category = await this.getCategory(work.categoryId || 0);
    const authorIds = this.workAuthorRelations.get(work.id) || [];
    const authors = await this.getAuthors();
    const workAuthors = authors.filter(author => authorIds.includes(author.id));

    return {
      ...work,
      category,
      authors: workAuthors,
    };
  }

  async getWorksByAuthor(authorId: number): Promise<WorkWithDetails[]> {
    const allWorks = await this.getWorks();
    const worksForAuthor = allWorks.filter(work => 
      work.authors?.some(author => author.id === authorId)
    );
    
    // Sort by title, then by copyright date
    return worksForAuthor.sort((a, b) => {
      const titleComparison = a.title.localeCompare(b.title);
      if (titleComparison !== 0) return titleComparison;
      
      // If titles are the same, sort by copyright date
      const aDate = a.copyrightDate || '';
      const bDate = b.copyrightDate || '';
      return aDate.localeCompare(bDate);
    });
  }

  async searchWorksByTitle(titlePrefix: string): Promise<WorkWithDetails[]> {
    const allWorks = await this.getWorks();
    return allWorks.filter(work => 
      work.title.toLowerCase().startsWith(titlePrefix.toLowerCase())
    );
  }

  async createWork(insertWork: InsertWork, authorIds: number[]): Promise<Work> {
    const id = this.currentId.works++;
    const work: Work = { 
      ...insertWork, 
      id,
      categoryId: insertWork.categoryId || null,
      copyrightDate: insertWork.copyrightDate || null,
    };
    this.works.set(id, work);
    this.workAuthorRelations.set(id, authorIds);
    return work;
  }

  async updateWork(id: number, updates: Partial<InsertWork>, authorIds?: number[]): Promise<Work | undefined> {
    const work = this.works.get(id);
    if (!work) return undefined;
    
    const updatedWork = { ...work, ...updates };
    this.works.set(id, updatedWork);
    
    if (authorIds !== undefined) {
      this.workAuthorRelations.set(id, authorIds);
    }
    
    return updatedWork;
  }

  async deleteWork(id: number): Promise<boolean> {
    this.workAuthorRelations.delete(id);
    return this.works.delete(id);
  }

  async getStats(): Promise<{
    totalBooks: number;
    totalAuthors: number;
    currentlyReading: number;
    booksRead: number;
  }> {
    const totalBooks = this.books.size;
    const totalAuthors = this.authors.size;
    const currentlyReading = Array.from(this.readingSessions.values()).filter(s => !s.isCompleted).length;
    const booksRead = Array.from(this.readingSessions.values()).filter(s => s.isCompleted).length;

    return {
      totalBooks,
      totalAuthors,
      currentlyReading,
      booksRead,
    };
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Author methods
  async getAuthors(): Promise<Author[]> {
    return await db.select().from(authors);
  }

  async getAuthor(id: number): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, id));
    return author || undefined;
  }

  async searchAuthorsByLastName(lastNamePrefix: string): Promise<Author[]> {
    return await db.select().from(authors).where(
      sql`${authors.lastName} ILIKE ${lastNamePrefix + '%'}`
    );
  }

  async createAuthor(insertAuthor: InsertAuthor): Promise<Author> {
    // Normalize empty values to empty strings for comparison
    const normalizeString = (str: string | null | undefined): string => (str || '').trim();
    
    const normalizedNew = {
      firstName: normalizeString(insertAuthor.firstName),
      lastName: normalizeString(insertAuthor.lastName),
      middleName: normalizeString(insertAuthor.middleName),
      extra: normalizeString(insertAuthor.extra)
    };

    // Get all existing authors and check for duplicates in JavaScript
    const allAuthors = await db.select().from(authors);
    
    const isDuplicate = allAuthors.some(existing => {
      const normalizedExisting = {
        firstName: normalizeString(existing.firstName),
        lastName: normalizeString(existing.lastName),
        middleName: normalizeString(existing.middleName),
        extra: normalizeString(existing.extra)
      };
      
      return normalizedExisting.firstName === normalizedNew.firstName &&
             normalizedExisting.lastName === normalizedNew.lastName &&
             normalizedExisting.middleName === normalizedNew.middleName &&
             normalizedExisting.extra === normalizedNew.extra;
    });

    if (isDuplicate) {
      throw new Error('An author with this name combination already exists');
    }

    const [author] = await db
      .insert(authors)
      .values(insertAuthor)
      .returning();
    return author;
  }

  async updateAuthor(id: number, updates: Partial<InsertAuthor>): Promise<Author | undefined> {
    // Get current author to merge with updates
    const currentAuthor = await this.getAuthor(id);
    if (!currentAuthor) {
      return undefined;
    }

    // Create complete author object with updates
    const updatedAuthor = {
      firstName: updates.firstName !== undefined ? updates.firstName : currentAuthor.firstName,
      lastName: updates.lastName !== undefined ? updates.lastName : currentAuthor.lastName,
      middleName: updates.middleName !== undefined ? updates.middleName : currentAuthor.middleName,
      extra: updates.extra !== undefined ? updates.extra : currentAuthor.extra,
      comments: updates.comments !== undefined ? updates.comments : currentAuthor.comments,
    };

    // Normalize empty values to empty strings for comparison
    const normalizeString = (str: string | null | undefined): string => (str || '').trim();
    
    const normalizedUpdated = {
      firstName: normalizeString(updatedAuthor.firstName),
      lastName: normalizeString(updatedAuthor.lastName),
      middleName: normalizeString(updatedAuthor.middleName),
      extra: normalizeString(updatedAuthor.extra)
    };

    // Get all existing authors (excluding current) and check for duplicates
    const allAuthors = await db.select().from(authors).where(ne(authors.id, id));
    
    const isDuplicate = allAuthors.some(existing => {
      const normalizedExisting = {
        firstName: normalizeString(existing.firstName),
        lastName: normalizeString(existing.lastName),
        middleName: normalizeString(existing.middleName),
        extra: normalizeString(existing.extra)
      };
      
      return normalizedExisting.firstName === normalizedUpdated.firstName &&
             normalizedExisting.lastName === normalizedUpdated.lastName &&
             normalizedExisting.middleName === normalizedUpdated.middleName &&
             normalizedExisting.extra === normalizedUpdated.extra;
    });

    if (isDuplicate) {
      throw new Error('An author with this name combination already exists');
    }

    // Convert empty strings to null for database storage
    const dbUpdates: Partial<InsertAuthor> = {};
    if (updates.firstName !== undefined) {
      dbUpdates.firstName = updates.firstName.trim() === '' ? null : updates.firstName;
    }
    if (updates.lastName !== undefined) {
      dbUpdates.lastName = updates.lastName;
    }
    if (updates.middleName !== undefined) {
      dbUpdates.middleName = updates.middleName.trim() === '' ? null : updates.middleName;
    }
    if (updates.extra !== undefined) {
      dbUpdates.extra = updates.extra.trim() === '' ? null : updates.extra;
    }
    if (updates.comments !== undefined) {
      dbUpdates.comments = updates.comments.trim() === '' ? null : updates.comments;
    }

    const [author] = await db
      .update(authors)
      .set(dbUpdates)
      .where(eq(authors.id, id))
      .returning();
    return author || undefined;
  }

  async deleteAuthor(id: number): Promise<boolean> {
    const result = await db.delete(authors).where(eq(authors.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategory(id: number): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateCategory(id: number, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(updates)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Series methods
  async getSeries(): Promise<Series[]> {
    return await db.select().from(series);
  }

  async getSeriesById(id: number): Promise<Series | undefined> {
    const [seriesData] = await db.select().from(series).where(eq(series.id, id));
    return seriesData || undefined;
  }

  async createSeries(insertSeries: InsertSeries): Promise<Series> {
    const [seriesData] = await db
      .insert(series)
      .values(insertSeries)
      .returning();
    return seriesData;
  }

  async updateSeries(id: number, updates: Partial<InsertSeries>): Promise<Series | undefined> {
    const [seriesData] = await db
      .update(series)
      .set(updates)
      .where(eq(series.id, id))
      .returning();
    return seriesData || undefined;
  }

  async deleteSeries(id: number): Promise<boolean> {
    const result = await db.delete(series).where(eq(series.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Book methods
  async getBooks(): Promise<BookWithDetails[]> {
    const booksData = await db
      .select({
        id: books.id,
        isbn: books.isbn,
        publicationDate: books.publicationDate,
        description: books.description,
        location: books.location,
        type: books.type,
        workId: books.workId,
      })
      .from(books);

    // Get work details for each book
    const booksWithDetails = await Promise.all(
      booksData.map(async (book) => {
        const work = await this.getWork(book.workId);
        return {
          ...book,
          work,
        };
      })
    );

    return booksWithDetails;
  }

  async getBook(id: number): Promise<BookWithDetails | undefined> {
    const [book] = await db
      .select({
        id: books.id,
        isbn: books.isbn,
        publicationDate: books.publicationDate,
        description: books.description,
        location: books.location,
        type: books.type,
        workId: books.workId,
      })
      .from(books)
      .where(eq(books.id, id));

    if (!book) return undefined;

    const work = await this.getWork(book.workId);
    return {
      ...book,
      work,
    };
  }

  async getBooksByWork(workId: number): Promise<Book[]> {
    return await db
      .select()
      .from(books)
      .where(eq(books.workId, workId));
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const [book] = await db
      .insert(books)
      .values(insertBook)
      .returning();
    return book;
  }

  async updateBook(id: number, updates: Partial<InsertBook>): Promise<Book | undefined> {
    const [book] = await db
      .update(books)
      .set(updates)
      .where(eq(books.id, id))
      .returning();
    return book || undefined;
  }

  async deleteBook(id: number): Promise<boolean> {
    const result = await db.delete(books).where(eq(books.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async searchBooks(query: string): Promise<BookWithDetails[]> {
    const allBooks = await this.getBooks();
    const lowercaseQuery = query.toLowerCase();
    
    return allBooks.filter(book => {
      
      // Search by ISBN
      if (book.isbn?.toLowerCase().includes(lowercaseQuery)) return true;
      
      // Search by work details
      if (book.work) {
        // Search by work title
        if (book.work.title.toLowerCase().includes(lowercaseQuery)) return true;
        
        // Search by authors
        if (book.work.authors?.some(author => 
          formatAuthorName(author).toLowerCase().includes(lowercaseQuery)
        )) return true;
        
        // Search by category
        if (book.work.category?.name.toLowerCase().includes(lowercaseQuery)) return true;
      }
      
      return false;
    });
  }

  async searchBooksByWorkTitle(titlePrefix: string): Promise<BookWithDetails[]> {
    const allBooks = await this.getBooks();
    return allBooks.filter(book => 
      book.work?.title.toLowerCase().startsWith(titlePrefix.toLowerCase())
    );
  }

  // Work methods
  async getWorks(): Promise<WorkWithDetails[]> {
    const worksData = await db
      .select({
        id: works.id,
        title: works.title,
        categoryId: works.categoryId,
        copyrightDate: works.copyrightDate,
        seriesId: works.seriesId,
        seriesPosition: works.seriesPosition,
        category: {
          id: categories.id,
          name: categories.name,
          description: categories.description,
        },
        series: {
          id: series.id,
          title: series.title,
          notes: series.notes,
        },
      })
      .from(works)
      .leftJoin(categories, eq(works.categoryId, categories.id))
      .leftJoin(series, eq(works.seriesId, series.id));

    // Get authors for each work
    const worksWithAuthors = await Promise.all(
      worksData.map(async (work) => {
        const workAuthorsData = await db
          .select({
            id: authors.id,
            firstName: authors.firstName,
            lastName: authors.lastName,
            middleName: authors.middleName,
            extra: authors.extra,
            comments: authors.comments,
          })
          .from(workAuthors)
          .innerJoin(authors, eq(workAuthors.authorId, authors.id))
          .where(eq(workAuthors.workId, work.id));

        return {
          id: work.id,
          title: work.title,
          categoryId: work.categoryId,
          copyrightDate: work.copyrightDate,
          seriesId: work.seriesId,
          seriesPosition: work.seriesPosition,
          category: work.category?.id ? work.category : undefined,
          series: work.series?.id ? work.series : undefined,
          authors: workAuthorsData,
        };
      })
    );

    return worksWithAuthors;
  }

  async getWork(id: number): Promise<WorkWithDetails | undefined> {
    const [workData] = await db
      .select({
        id: works.id,
        title: works.title,
        categoryId: works.categoryId,
        copyrightDate: works.copyrightDate,
        seriesId: works.seriesId,
        seriesPosition: works.seriesPosition,
        category: {
          id: categories.id,
          name: categories.name,
          description: categories.description,
        },
        series: {
          id: series.id,
          title: series.title,
          notes: series.notes,
        },
      })
      .from(works)
      .leftJoin(categories, eq(works.categoryId, categories.id))
      .leftJoin(series, eq(works.seriesId, series.id))
      .where(eq(works.id, id));

    if (!workData) return undefined;

    // Get authors for this work
    const workAuthorsData = await db
      .select({
        id: authors.id,
        firstName: authors.firstName,
        lastName: authors.lastName,
        middleName: authors.middleName,
        extra: authors.extra,
        comments: authors.comments,
      })
      .from(workAuthors)
      .innerJoin(authors, eq(workAuthors.authorId, authors.id))
      .where(eq(workAuthors.workId, id));

    return {
      id: workData.id,
      title: workData.title,
      categoryId: workData.categoryId,
      copyrightDate: workData.copyrightDate,
      seriesId: workData.seriesId,
      seriesPosition: workData.seriesPosition,
      category: workData.category?.id ? workData.category : undefined,
      series: workData.series?.id ? workData.series : undefined,
      authors: workAuthorsData,
    };
  }

  async getWorksByAuthor(authorId: number): Promise<WorkWithDetails[]> {
    const worksData = await db
      .select({
        id: works.id,
        title: works.title,
        categoryId: works.categoryId,
        copyrightDate: works.copyrightDate,
        seriesId: works.seriesId,
        seriesPosition: works.seriesPosition,
        category: {
          id: categories.id,
          name: categories.name,
          description: categories.description,
        },
        series: {
          id: series.id,
          title: series.title,
          notes: series.notes,
        },
      })
      .from(works)
      .leftJoin(categories, eq(works.categoryId, categories.id))
      .leftJoin(series, eq(works.seriesId, series.id))
      .innerJoin(workAuthors, eq(works.id, workAuthors.workId))
      .where(eq(workAuthors.authorId, authorId))
      .orderBy(works.title, works.copyrightDate);

    // Get all authors for each work (not just the filtered author)
    const worksWithAuthors = await Promise.all(
      worksData.map(async (work) => {
        const workAuthorsData = await db
          .select({
            id: authors.id,
            firstName: authors.firstName,
            lastName: authors.lastName,
            middleName: authors.middleName,
            extra: authors.extra,
            comments: authors.comments,
          })
          .from(workAuthors)
          .innerJoin(authors, eq(workAuthors.authorId, authors.id))
          .where(eq(workAuthors.workId, work.id));

        return {
          id: work.id,
          title: work.title,
          categoryId: work.categoryId,
          copyrightDate: work.copyrightDate,
          seriesId: work.seriesId,
          seriesPosition: work.seriesPosition,
          category: work.category?.id ? work.category : undefined,
          series: work.series?.id ? work.series : undefined,
          authors: workAuthorsData,
        };
      })
    );

    return worksWithAuthors;
  }

  async searchWorksByTitle(titlePrefix: string): Promise<WorkWithDetails[]> {
    const worksData = await db
      .select({
        id: works.id,
        title: works.title,
        categoryId: works.categoryId,
        copyrightDate: works.copyrightDate,
        seriesId: works.seriesId,
        seriesPosition: works.seriesPosition,
        category: {
          id: categories.id,
          name: categories.name,
          description: categories.description,
        },
        series: {
          id: series.id,
          title: series.title,
          notes: series.notes,
        },
      })
      .from(works)
      .leftJoin(categories, eq(works.categoryId, categories.id))
      .leftJoin(series, eq(works.seriesId, series.id))
      .where(sql`${works.title} ILIKE ${titlePrefix + '%'}`)
      .orderBy(works.title);

    // Get all authors for each work
    const worksWithAuthors = await Promise.all(
      worksData.map(async (work) => {
        const workAuthorsData = await db
          .select({
            id: authors.id,
            firstName: authors.firstName,
            lastName: authors.lastName,
            middleName: authors.middleName,
            extra: authors.extra,
            comments: authors.comments,
          })
          .from(workAuthors)
          .innerJoin(authors, eq(workAuthors.authorId, authors.id))
          .where(eq(workAuthors.workId, work.id));

        return {
          id: work.id,
          title: work.title,
          categoryId: work.categoryId,
          copyrightDate: work.copyrightDate,
          seriesId: work.seriesId,
          seriesPosition: work.seriesPosition,
          category: work.category?.id ? work.category : undefined,
          series: work.series?.id ? work.series : undefined,
          authors: workAuthorsData,
        };
      })
    );

    return worksWithAuthors;
  }

  async createWork(insertWork: InsertWork, authorIds: number[]): Promise<Work> {
    const [work] = await db
      .insert(works)
      .values(insertWork)
      .returning();

    // Insert work-author relationships
    if (authorIds.length > 0) {
      await db
        .insert(workAuthors)
        .values(authorIds.map(authorId => ({ workId: work.id, authorId })));
    }

    return work;
  }

  async updateWork(id: number, updates: Partial<InsertWork>, authorIds?: number[]): Promise<Work | undefined> {
    const [work] = await db
      .update(works)
      .set(updates)
      .where(eq(works.id, id))
      .returning();

    if (!work) return undefined;

    // Update work-author relationships if provided
    if (authorIds !== undefined) {
      // Delete existing relationships
      await db.delete(workAuthors).where(eq(workAuthors.workId, id));
      
      // Insert new relationships
      if (authorIds.length > 0) {
        await db
          .insert(workAuthors)
          .values(authorIds.map(authorId => ({ workId: id, authorId })));
      }
    }

    return work;
  }

  async deleteWork(id: number): Promise<boolean> {
    // Delete work-author relationships first
    await db.delete(workAuthors).where(eq(workAuthors.workId, id));
    
    // Delete the work
    const result = await db.delete(works).where(eq(works.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Reading session methods
  async getReadingSessions(): Promise<ReadingSessionWithDetails[]> {
    const sessionsData = await db
      .select({
        id: readingSessions.id,
        bookId: readingSessions.bookId,
        startDate: readingSessions.startDate,
        endDate: readingSessions.endDate,
        progress: readingSessions.progress,
        totalPages: readingSessions.totalPages,
        notes: readingSessions.notes,
        isCompleted: readingSessions.isCompleted,
      })
      .from(readingSessions);

    // Get book details for each session
    const sessionsWithDetails = await Promise.all(
      sessionsData.map(async (session) => {
        const book = await this.getBook(session.bookId);
        return {
          ...session,
          book,
        };
      })
    );

    return sessionsWithDetails;
  }

  async getReadingSession(id: number): Promise<ReadingSessionWithDetails | undefined> {
    const [session] = await db
      .select({
        id: readingSessions.id,
        bookId: readingSessions.bookId,
        startDate: readingSessions.startDate,
        endDate: readingSessions.endDate,
        progress: readingSessions.progress,
        totalPages: readingSessions.totalPages,
        notes: readingSessions.notes,
        isCompleted: readingSessions.isCompleted,
      })
      .from(readingSessions)
      .where(eq(readingSessions.id, id));

    if (!session) return undefined;

    const book = await this.getBook(session.bookId);
    return {
      ...session,
      book,
    };
  }

  async getReadingSessionsByBook(bookId: number): Promise<ReadingSessionWithDetails[]> {
    const sessionsData = await db
      .select({
        id: readingSessions.id,
        bookId: readingSessions.bookId,
        startDate: readingSessions.startDate,
        endDate: readingSessions.endDate,
        progress: readingSessions.progress,
        totalPages: readingSessions.totalPages,
        notes: readingSessions.notes,
        isCompleted: readingSessions.isCompleted,
      })
      .from(readingSessions)
      .where(eq(readingSessions.bookId, bookId));

    // Get book details for each session
    const sessionsWithDetails = await Promise.all(
      sessionsData.map(async (session) => {
        const book = await this.getBook(session.bookId);
        return {
          ...session,
          book,
        };
      })
    );

    return sessionsWithDetails;
  }

  async createReadingSession(insertSession: InsertReadingSession): Promise<ReadingSession> {
    const [session] = await db
      .insert(readingSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async updateReadingSession(id: number, updates: Partial<InsertReadingSession>): Promise<ReadingSession | undefined> {
    const [session] = await db
      .update(readingSessions)
      .set(updates)
      .where(eq(readingSessions.id, id))
      .returning();
    return session || undefined;
  }

  async deleteReadingSession(id: number): Promise<boolean> {
    const result = await db.delete(readingSessions).where(eq(readingSessions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getCurrentReadingSessions(): Promise<ReadingSessionWithDetails[]> {
    const sessionsData = await db
      .select({
        id: readingSessions.id,
        bookId: readingSessions.bookId,
        startDate: readingSessions.startDate,
        endDate: readingSessions.endDate,
        progress: readingSessions.progress,
        totalPages: readingSessions.totalPages,
        notes: readingSessions.notes,
        isCompleted: readingSessions.isCompleted,
      })
      .from(readingSessions)
      .where(eq(readingSessions.isCompleted, false));

    // Get book details for each session
    const sessionsWithDetails = await Promise.all(
      sessionsData.map(async (session) => {
        const book = await this.getBook(session.bookId);
        return {
          ...session,
          book,
        };
      })
    );

    return sessionsWithDetails;
  }

  // Statistics methods
  async getStats(): Promise<{
    totalBooks: number;
    totalAuthors: number;
    currentlyReading: number;
    booksRead: number;
    booksByType: { [key: string]: number };
  }> {
    const [totalBooks] = await db.select({ count: sql<number>`COUNT(*)` }).from(books);
    const [totalAuthors] = await db.select({ count: sql<number>`COUNT(*)` }).from(authors);
    const [currentlyReading] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(readingSessions)
      .where(eq(readingSessions.isCompleted, false));
    const [booksRead] = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${readingSessions.bookId})` })
      .from(readingSessions)
      .where(eq(readingSessions.isCompleted, true));

    // Get books by type
    const booksByTypeResults = await db
      .select({ 
        type: books.type, 
        count: sql<number>`COUNT(*)` 
      })
      .from(books)
      .groupBy(books.type);

    const booksByType: { [key: string]: number } = {};
    booksByTypeResults.forEach(result => {
      booksByType[result.type] = result.count;
    });

    return {
      totalBooks: totalBooks.count,
      totalAuthors: totalAuthors.count,
      currentlyReading: currentlyReading.count,
      booksRead: booksRead.count,
      booksByType,
    };
  }
}

export const storage = new DatabaseStorage();
