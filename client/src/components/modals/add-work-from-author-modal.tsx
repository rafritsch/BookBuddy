import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useCategories } from "@/hooks/use-categories";
import { useCreateWork } from "@/hooks/use-works";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { insertWorkSchema, type InsertWork, formatAuthorName, type Author } from "@shared/schema";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface AddWorkFromAuthorModalProps {
  author: Author | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddWorkFromAuthorModal({ author, isOpen, onClose }: AddWorkFromAuthorModalProps) {
  const { data: categories } = useCategories();
  const createWorkMutation = useCreateWork();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertWork>({
    resolver: zodResolver(insertWorkSchema),
    defaultValues: {
      title: "",
      categoryId: 0,
      copyrightDate: "",
    },
  });

  const onSubmit = async (data: InsertWork) => {
    if (!author) return;
    
    try {
      // Create work with the pre-selected author
      const workWithAuthor = {
        ...data,
        authorIds: [author.id]
      };
      
      const response = await fetch('/api/works', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workWithAuthor),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create work');
      }
      
      toast({
        title: "Success",
        description: "Work created successfully with author assigned",
      });
      
      // Invalidate the works by author cache to refresh the list
      if (author) {
        queryClient.invalidateQueries({ queryKey: ["/api/authors", author.id, "works"] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/works"] });
      
      form.reset({
        title: "",
        categoryId: 0,
        copyrightDate: "",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create work",
        variant: "destructive",
      });
    }
  };

  if (!author) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Work for Author</DialogTitle>
        </DialogHeader>
        
        {/* Display author information */}
        <Card className="bg-muted/50">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Author</p>
                <p className="font-medium">{formatAuthorName(author)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter work title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="copyrightDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Copyright Date</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter copyright date (optional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createWorkMutation.isPending}>
                {createWorkMutation.isPending ? "Creating..." : "Create Work"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}