import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Series, InsertSeries } from "@shared/schema";

export function useSeries() {
  return useQuery({
    queryKey: ["/api/series"],
    queryFn: async () => {
      const response = await fetch("/api/series", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch series");
      return response.json() as Promise<Series[]>;
    },
  });
}

export function useSeriesById(id: number) {
  return useQuery({
    queryKey: ["/api/series", id],
    queryFn: async () => {
      const response = await fetch(`/api/series/${id}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch series");
      return response.json() as Promise<Series>;
    },
  });
}

export function useCreateSeries() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (series: InsertSeries) => {
      const response = await apiRequest("POST", "/api/series", series);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/series"] });
    },
  });
}

export function useUpdateSeries() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, series }: { id: number; series: Partial<InsertSeries> }) => {
      const response = await apiRequest("PUT", `/api/series/${id}`, series);
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/series"] });
      queryClient.invalidateQueries({ queryKey: ["/api/series", id] });
    },
  });
}

export function useDeleteSeries() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/series/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/series"] });
    },
  });
}