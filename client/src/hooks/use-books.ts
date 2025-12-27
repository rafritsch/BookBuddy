import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { BookWithDetails, InsertBook, Book } from "@shared/schema";

export function useBooks(searchQuery?: string) {
  return useQuery({
    queryKey: ["/api/books", searchQuery],
    queryFn: async () => {
      const url = searchQuery ? `/api/books?search=${encodeURIComponent(searchQuery)}` : "/api/books";
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch books");
      return response.json() as Promise<BookWithDetails[]>;
    },
  });
}

export function useBook(id: number) {
  return useQuery({
    queryKey: ["/api/books", id],
    queryFn: async () => {
      const response = await fetch(`/api/books/${id}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch book");
      return response.json() as Promise<BookWithDetails>;
    },
  });
}

export function useBooksByWork(workId: number) {
  return useQuery({
    queryKey: ["/api/works", workId, "books"],
    queryFn: async () => {
      const response = await fetch(`/api/works/${workId}/books`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch books by work");
      return response.json() as Promise<Book[]>;
    },
    enabled: !!workId,
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (book: InsertBook) => {
      const response = await apiRequest("POST", "/api/books", book);
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/works", variables.workId, "books"] });
    },
  });
}

export function useUpdateBook() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, book }: { id: number; book: Partial<InsertBook> }) => {
      const response = await apiRequest("PUT", `/api/books/${id}`, book);
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/books", id] });
    },
  });
}

export function useSearchBooksByWorkTitle(titlePrefix: string) {
  return useQuery({
    queryKey: ["/api/books/search", titlePrefix],
    queryFn: async () => {
      if (!titlePrefix.trim()) return [];
      const response = await fetch(`/api/books/search?title=${encodeURIComponent(titlePrefix)}`, { 
        credentials: "include" 
      });
      if (!response.ok) throw new Error("Failed to search books by work title");
      return response.json() as Promise<BookWithDetails[]>;
    },
    enabled: !!titlePrefix.trim(),
  });
}

export function useDeleteBook() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/books/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/works"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}
