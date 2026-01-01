import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { WorkWithDetails, InsertWork } from "@shared/schema";

export function useWorks() {
  return useQuery({
    queryKey: ["/api/works"],
    queryFn: async () => {
      const response = await fetch("/api/works", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch works");
      return response.json() as Promise<WorkWithDetails[]>;
    },
  });
}

export function useWork(id: number) {
  return useQuery({
    queryKey: ["/api/works", id],
    queryFn: async () => {
      const response = await fetch(`/api/works/${id}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch work");
      return response.json() as Promise<WorkWithDetails>;
    },
  });
}

export function useWorksByAuthor(authorId: number) {
  return useQuery({
    queryKey: ["/api/authors", authorId, "works"],
    queryFn: async () => {
      const response = await fetch(`/api/authors/${authorId}/works`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch works by author");
      return response.json() as Promise<WorkWithDetails[]>;
    },
    enabled: !!authorId,
  });
}

export function useCreateWork() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { work: InsertWork; authorIds: number[] }) => {
      const response = await apiRequest("POST", "/api/works", { ...data.work, authorIds: data.authorIds });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/works"] });
    },
  });
}

export function useSearchWorks(titlePrefix: string) {
  return useQuery({
    queryKey: ["/api/works/search", titlePrefix],
    queryFn: async () => {
      if (!titlePrefix.trim()) return [];
      const response = await fetch(`/api/works/search?title=${encodeURIComponent(titlePrefix)}`, { 
        credentials: "include" 
      });
      if (!response.ok) throw new Error("Failed to search works");
      return response.json() as Promise<WorkWithDetails[]>;
    },
    enabled: !!titlePrefix.trim(),
  });
}

export function useUpdateWork() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, work, authorIds }: { id: number; work: Partial<InsertWork>; authorIds?: number[] }) => {
      const response = await apiRequest("PUT", `/api/works/${id}`, { ...work, authorIds });
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/works"] });
      queryClient.invalidateQueries({ queryKey: ["/api/works", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/authors"] });
    },
  });
}

export function useDeleteWork() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/works/${id}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/works"] });
    },
  });
}