import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertAuthorSchema,
  insertCategorySchema,
  insertSeriesSchema,
  insertWorkSchema,
  insertBookSchema,
  insertReadingSessionSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authors routes
  app.get("/api/authors", async (req, res) => {
    try {
      const authors = await storage.getAuthors();
      res.json(authors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch authors" });
    }
  });

  app.get("/api/authors/search", async (req, res) => {
    try {
      const { lastName } = req.query;
      if (!lastName || typeof lastName !== 'string') {
        return res.status(400).json({ message: "lastName query parameter is required" });
      }
      const authors = await storage.searchAuthorsByLastName(lastName);
      res.json(authors);
    } catch (error) {
      res.status(500).json({ message: "Failed to search authors" });
    }
  });

  app.get("/api/authors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const author = await storage.getAuthor(id);
      if (!author) {
        return res.status(404).json({ message: "Author not found" });
      }
      res.json(author);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch author" });
    }
  });

  app.post("/api/authors", async (req, res) => {
    try {
      const authorData = insertAuthorSchema.parse(req.body);
      const author = await storage.createAuthor(authorData);
      res.status(201).json(author);
    } catch (error: any) {
      if (error.message && error.message.includes("already exists")) {
        res.status(409).json({ message: error.message });
      } else {
        res.status(400).json({ message: "Invalid author data" });
      }
    }
  });

  app.put("/api/authors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const authorData = insertAuthorSchema.partial().parse(req.body);
      const author = await storage.updateAuthor(id, authorData);
      if (!author) {
        return res.status(404).json({ message: "Author not found" });
      }
      res.json(author);
    } catch (error: any) {
      if (error.message && error.message.includes("already exists")) {
        res.status(409).json({ message: error.message });
      } else {
        res.status(400).json({ message: "Invalid author data" });
      }
    }
  });

  app.delete("/api/authors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteAuthor(id);
      if (!deleted) {
        return res.status(404).json({ message: "Author not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete author" });
    }
  });

  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const category = await storage.getCategory(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data" });
    }
  });

  app.put("/api/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const categoryData = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(id, categoryData);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data" });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Series routes
  app.get("/api/series", async (req, res) => {
    try {
      const series = await storage.getSeries();
      res.json(series);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch series" });
    }
  });

  app.get("/api/series/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const series = await storage.getSeriesById(id);
      if (!series) {
        return res.status(404).json({ message: "Series not found" });
      }
      res.json(series);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch series" });
    }
  });

  app.post("/api/series", async (req, res) => {
    try {
      const seriesData = insertSeriesSchema.parse(req.body);
      const series = await storage.createSeries(seriesData);
      res.status(201).json(series);
    } catch (error) {
      res.status(400).json({ message: "Invalid series data" });
    }
  });

  app.put("/api/series/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const seriesData = insertSeriesSchema.partial().parse(req.body);
      const series = await storage.updateSeries(id, seriesData);
      if (!series) {
        return res.status(404).json({ message: "Series not found" });
      }
      res.json(series);
    } catch (error) {
      res.status(400).json({ message: "Invalid series data" });
    }
  });

  app.delete("/api/series/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteSeries(id);
      if (!deleted) {
        return res.status(404).json({ message: "Series not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete series" });
    }
  });

  // Books routes
  app.get("/api/books", async (req, res) => {
    try {
      const { search } = req.query;
      let books;
      
      if (search && typeof search === 'string') {
        books = await storage.searchBooks(search);
      } else {
        books = await storage.getBooks();
      }
      
      res.json(books);
    } catch (error) {
      console.error("Books fetch error:", error);
      res.status(500).json({ message: "Failed to fetch books", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get("/api/books/search", async (req, res) => {
    try {
      const { title } = req.query;
      if (!title || typeof title !== 'string') {
        return res.status(400).json({ message: "title query parameter is required" });
      }
      const books = await storage.searchBooksByWorkTitle(title);
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to search books by work title" });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const book = await storage.getBook(id);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch book" });
    }
  });

  app.post("/api/books", async (req, res) => {
    try {
      console.log("Book create request body:", req.body);
      const bookData = insertBookSchema.parse(req.body);
      console.log("Parsed book data:", bookData);
      
      // Convert empty publication date to undefined
      if (bookData.publicationDate === "") {
        bookData.publicationDate = undefined;
      }
      
      const book = await storage.createBook(bookData);
      console.log("Created book:", book);
      res.status(201).json(book);
    } catch (error) {
      console.error("Book creation error:", error);
      res.status(400).json({ message: "Invalid book data", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.put("/api/books/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const bookData = insertBookSchema.partial().parse(req.body);
      
      // Convert empty publication date to undefined
      if (bookData.publicationDate === "") {
        bookData.publicationDate = undefined;
      }
      
      const book = await storage.updateBook(id, bookData);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      res.status(400).json({ message: "Invalid book data" });
    }
  });

  app.delete("/api/books/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBook(id);
      if (!deleted) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete book" });
    }
  });

  // Works routes
  app.get("/api/works/:id/books", async (req, res) => {
    try {
      const workId = parseInt(req.params.id);
      const books = await storage.getBooksByWork(workId);
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch books by work" });
    }
  });

  // Reading sessions routes
  app.get("/api/reading-sessions", async (req, res) => {
    try {
      const { bookId, current } = req.query;
      
      let sessions;
      if (bookId) {
        sessions = await storage.getReadingSessionsByBook(parseInt(bookId as string));
      } else if (current === 'true') {
        sessions = await storage.getCurrentReadingSessions();
      } else {
        sessions = await storage.getReadingSessions();
      }
      
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reading sessions" });
    }
  });

  app.get("/api/reading-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.getReadingSession(id);
      if (!session) {
        return res.status(404).json({ message: "Reading session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reading session" });
    }
  });

  app.post("/api/reading-sessions", async (req, res) => {
    try {
      console.log("Reading session request body:", req.body);
      
      // Convert date strings to Date objects
      const requestData = { ...req.body };
      if (requestData.startDate && typeof requestData.startDate === 'string') {
        requestData.startDate = new Date(requestData.startDate);
      }
      if (requestData.endDate && typeof requestData.endDate === 'string') {
        requestData.endDate = new Date(requestData.endDate);
      }
      
      const sessionData = insertReadingSessionSchema.parse(requestData);
      console.log("Parsed session data:", sessionData);
      const session = await storage.createReadingSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Reading session validation error:", error);
      res.status(400).json({ message: "Invalid reading session data", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.put("/api/reading-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Convert date strings to Date objects
      const requestData = { ...req.body };
      if (requestData.startDate && typeof requestData.startDate === 'string') {
        requestData.startDate = new Date(requestData.startDate);
      }
      if (requestData.endDate && typeof requestData.endDate === 'string') {
        requestData.endDate = new Date(requestData.endDate);
      }
      
      const sessionData = insertReadingSessionSchema.partial().parse(requestData);
      const session = await storage.updateReadingSession(id, sessionData);
      if (!session) {
        return res.status(404).json({ message: "Reading session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid reading session data" });
    }
  });

  app.delete("/api/reading-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteReadingSession(id);
      if (!deleted) {
        return res.status(404).json({ message: "Reading session not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete reading session" });
    }
  });

  // Works routes
  app.get("/api/works", async (req, res) => {
    try {
      const works = await storage.getWorks();
      res.json(works);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch works" });
    }
  });

  app.get("/api/works/search", async (req, res) => {
    try {
      const { title } = req.query;
      if (!title || typeof title !== 'string') {
        return res.status(400).json({ message: "title query parameter is required" });
      }
      const works = await storage.searchWorksByTitle(title);
      res.json(works);
    } catch (error) {
      res.status(500).json({ message: "Failed to search works" });
    }
  });

  app.get("/api/authors/:id/works", async (req, res) => {
    try {
      const authorId = parseInt(req.params.id);
      const works = await storage.getWorksByAuthor(authorId);
      res.json(works);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch works by author" });
    }
  });

  app.get("/api/works/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const work = await storage.getWork(id);
      if (!work) {
        return res.status(404).json({ message: "Work not found" });
      }
      res.json(work);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch work" });
    }
  });

  app.post("/api/works", async (req, res) => {
    try {
      console.log("Work create request body:", req.body);
      const { authorIds, ...workData } = req.body;
      
      // Validate work data using schema
      const validatedWorkData = insertWorkSchema.parse(workData);
      console.log("Validated work data:", validatedWorkData);
      
      const work = await storage.createWork(validatedWorkData, authorIds || []);
      console.log("Created work:", work);
      res.status(201).json(work);
    } catch (error: any) {
      console.error("Work creation error:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ 
          message: "Invalid work data", 
          errors: error.errors,
          details: error.message 
        });
      } else {
        res.status(400).json({ 
          message: "Invalid work data", 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }
  });

  app.put("/api/works/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { authorIds, ...workData } = req.body;
      
      // Validate work data using schema
      const validatedWorkData = insertWorkSchema.partial().parse(workData);
      
      const work = await storage.updateWork(id, validatedWorkData, authorIds);
      if (!work) {
        return res.status(404).json({ message: "Work not found" });
      }
      res.json(work);
    } catch (error: any) {
      console.error("Work update error:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ 
          message: "Invalid work data", 
          errors: error.errors,
          details: error.message 
        });
      } else {
        res.status(400).json({ 
          message: "Invalid work data", 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }
  });

  app.delete("/api/works/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWork(id);
      if (!deleted) {
        return res.status(404).json({ message: "Work not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete work" });
    }
  });

  // Statistics route
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
