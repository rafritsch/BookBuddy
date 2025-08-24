import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSeriesSchema } from "@shared/schema";
import type { InsertSeries, Series } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useUpdateSeries } from "@/hooks/use-series";
import { useToast } from "@/hooks/use-toast";

interface EditSeriesModalProps {
  series: Series | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditSeriesModal({ series, isOpen, onClose }: EditSeriesModalProps) {
  const updateSeriesMutation = useUpdateSeries();
  const { toast } = useToast();

  const form = useForm<InsertSeries>({
    resolver: zodResolver(insertSeriesSchema),
    defaultValues: {
      title: series?.title || "",
      notes: series?.notes || "",
    },
  });

  React.useEffect(() => {
    if (series) {
      form.reset({
        title: series.title,
        notes: series.notes || "",
      });
    }
  }, [series, form]);

  const onSubmit = async (data: InsertSeries) => {
    if (!series) return;
    
    try {
      await updateSeriesMutation.mutateAsync({ id: series.id, series: data });
      toast({
        title: "Success",
        description: "Series updated successfully",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update series",
        variant: "destructive",
      });
    }
  };

  if (!series) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Series</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter series title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter series notes (optional)" 
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-4 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateSeriesMutation.isPending}>
                {updateSeriesMutation.isPending ? "Updating..." : "Update Series"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}