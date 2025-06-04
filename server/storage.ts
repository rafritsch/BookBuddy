import { 
  users, 
  authors, 
  categories, 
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

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Author methods
  getAuthors(): Promise<Author[]>;
  getAuthor(id: number): Promise<Author | undefined>;
  createAuthor(author: InsertAuthor): Promise<Author>;
  updateAuthor(id: number, author: Partial<InsertAuthor>): Promise<Author | undefined>;
  deleteAuthor(id: number): Promise<boolean>;

  // Category methods
  getCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;

  // Book methods
  getBooks(): Promise<BookWithDetails[]>;
  getBook(id: number): Promise<BookWithDetails | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: number, book: Partial<InsertBook>): Promise<Book | undefined>;
  deleteBook(id: number): Promise<boolean>;
  searchBooks(query: string): Promise<BookWithDetails[]>;

  // Work methods
  getWorks(): Promise<WorkWithDetails[]>;
  getWork(id: number): Promise<WorkWithDetails | undefined>;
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
  private books: Map<number, Book>;
  private works: Map<number, Work>;
  private workAuthorRelations: Map<number, number[]>; // workId -> authorIds
  private readingSessions: Map<number, ReadingSession>;
  private currentId: { users: number; authors: number; categories: number; books: number; works: number; sessions: number };

  constructor() {
    this.users = new Map();
    this.authors = new Map();
    this.categories = new Map();
    this.books = new Map();
    this.works = new Map();
    this.workAuthorRelations = new Map();
    this.readingSessions = new Map();
    this.currentId = { users: 1, authors: 1, categories: 1, books: 1, works: 1, sessions: 1 };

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

  // Book methods
  async getBooks(): Promise<BookWithDetails[]> {
    const books = Array.from(this.books.values());
    return books.map(book => ({
      ...book,
      author: book.authorId ? this.authors.get(book.authorId) : undefined,
      category: book.categoryId ? this.categories.get(book.categoryId) : undefined,
    }));
  }

  async getBook(id: number): Promise<BookWithDetails | undefined> {
    const book = this.books.get(id);
    if (!book) return undefined;

    return {
      ...book,
      author: book.authorId ? this.authors.get(book.authorId) : undefined,
      category: book.categoryId ? this.categories.get(book.categoryId) : undefined,
    };
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const id = this.currentId.books++;
    const book: Book = { 
      ...insertBook, 
      id,
      description: insertBook.description || null,
      isbn: insertBook.isbn || null,
      publicationDate: insertBook.publicationDate || null,
      authorId: insertBook.authorId || null,
      categoryId: insertBook.categoryId || null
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
    
    return books.filter(book => 
      book.title.toLowerCase().includes(lowercaseQuery) ||
      (book.author ? formatAuthorName(book.author).toLowerCase().includes(lowercaseQuery) : false) ||
      book.category?.name.toLowerCase().includes(lowercaseQuery) ||
      book.isbn?.toLowerCase().includes(lowercaseQuery)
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

export const storage = new MemStorage();
