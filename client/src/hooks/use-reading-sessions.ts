import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ReadingSessionWithDetails, InsertReadingSession } from "@shared/schema";

export function useReadingSessions(bookId?: number, currentOnly?: boolean) {
  return useQuery({
    queryKey: ["/api/reading-sessions", bookId, currentOnly],
    queryFn: async () => {
      let url = "/api/reading-sessions";
      const params = new URLSearchParams();
      
      if (bookId) params.append("bookId", bookId.toString());
      if (currentOnly) params.append("current", "true");
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch reading sessions");
      return response.json() as Promise<ReadingSessionWithDetails[]>;
    },
  });
}

export function useReadingSession(id: number) {
  return useQuery({
    queryKey: ["/api/reading-sessions", id],
    queryFn: async () => {
      const response = await fetch(`/api/reading-sessions/${id}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch reading session");
      return response.json() as Promise<ReadingSessionWithDetails>;
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const response = await fetch("/api/stats", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json() as Promise<{
        totalBooks: number;
        totalAuthors: number;
        currentlyReading: number;
        booksRead: number;
        booksByType: { [key: string]: number };
      }>;
    },
  });
}

export function useCreateReadingSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (session: InsertReadingSession) => {
      const response = await apiRequest("POST", "/api/reading-sessions", session);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}

export function useUpdateReadingSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, session }: { id: number; session: Partial<InsertReadingSession> }) => {
      const response = await apiRequest("PUT", `/api/reading-sessions/${id}`, session);
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reading-sessions", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}

export function useDeleteReadingSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/reading-sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}
