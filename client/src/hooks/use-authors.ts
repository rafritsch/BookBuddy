import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Author, InsertAuthor } from "@shared/schema";

export function useAuthors() {
  return useQuery({
    queryKey: ["/api/authors"],
    queryFn: async () => {
      const response = await fetch("/api/authors", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch authors");
      return response.json() as Promise<Author[]>;
    },
  });
}

export function useAuthor(id: number) {
  return useQuery({
    queryKey: ["/api/authors", id],
    queryFn: async () => {
      const response = await fetch(`/api/authors/${id}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch author");
      return response.json() as Promise<Author>;
    },
  });
}

export function useCreateAuthor() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (author: InsertAuthor) => {
      const response = await apiRequest("POST", "/api/authors", author);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors/search"], exact: false });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}

export function useUpdateAuthor() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, author }: { id: number; author: Partial<InsertAuthor> }) => {
      const response = await apiRequest("PUT", `/api/authors/${id}`, author);
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors/search"], exact: false });
    },
  });
}

export function useSearchAuthors(lastNamePrefix: string) {
  return useQuery({
    queryKey: ["/api/authors/search", lastNamePrefix],
    queryFn: async () => {
      if (!lastNamePrefix.trim()) return [];
      const response = await fetch(`/api/authors/search?lastName=${encodeURIComponent(lastNamePrefix)}`, { 
        credentials: "include" 
      });
      if (!response.ok) throw new Error("Failed to search authors");
      return response.json() as Promise<Author[]>;
    },
    enabled: !!lastNamePrefix.trim(),
  });
}

export function useDeleteAuthor() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/authors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/authors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors/search"], exact: false });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });
}
