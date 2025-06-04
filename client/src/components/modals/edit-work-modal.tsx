import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCategories } from "@/hooks/use-categories";
import { useAuthors } from "@/hooks/use-authors";
import { useUpdateWork } from "@/hooks/use-works";
import { useToast } from "@/hooks/use-toast";
import { insertWorkSchema, type InsertWork, type WorkWithDetails, formatAuthorName } from "@shared/schema";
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
import { Checkbox } from "@/components/ui/checkbox";

interface EditWorkModalProps {
  work: WorkWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditWorkModal({ work, isOpen, onClose }: EditWorkModalProps) {
  const { data: categories } = useCategories();
  const { data: authors } = useAuthors();
  const updateWorkMutation = useUpdateWork();
  const { toast } = useToast();
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<number[]>([]);

  const form = useForm<InsertWork>({
    resolver: zodResolver(insertWorkSchema),
    defaultValues: {
      title: work?.title || "",
      categoryId: work?.categoryId || 0,
      copyrightDate: work?.copyrightDate || "",
    },
  });

  React.useEffect(() => {
    if (work) {
      form.reset({
        title: work.title,
        categoryId: work.categoryId || 0,
        copyrightDate: work.copyrightDate || "",
      });
      setSelectedAuthorIds(work.authors?.map(a => a.id) || []);
    }
  }, [work, form]);

  const onSubmit = async (data: InsertWork) => {
    if (!work) return;
    
    try {
      if (selectedAuthorIds.length === 0) {
        toast({
          title: "Error",
          description: "Please select at least one author",
          variant: "destructive",
        });
        return;
      }

      await updateWorkMutation.mutateAsync({ id: work.id, work: data, authorIds: selectedAuthorIds });
      toast({
        title: "Success",
        description: "Work updated successfully",
      });
      form.reset();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update work",
        variant: "destructive",
      });
    }
  };

  const handleAuthorToggle = (authorId: number) => {
    setSelectedAuthorIds(prev => 
      prev.includes(authorId) 
        ? prev.filter(id => id !== authorId)
        : [...prev, authorId]
    );
  };

  if (!work) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Work</DialogTitle>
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
                    <Input placeholder="Enter work title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select 
                      value={field.value?.toString() || ""} 
                      onValueChange={(value) => field.onChange(parseInt(value) || null)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                      <Input 
                        placeholder="e.g., 1960" 
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormLabel>Authors *</FormLabel>
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {authors?.map((author) => (
                  <div key={author.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`author-${author.id}`}
                      checked={selectedAuthorIds.includes(author.id)}
                      onCheckedChange={() => handleAuthorToggle(author.id)}
                    />
                    <label 
                      htmlFor={`author-${author.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {formatAuthorName(author)}
                    </label>
                  </div>
                ))}
              </div>
              {selectedAuthorIds.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">Please select at least one author</p>
              )}
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t border-border">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateWorkMutation.isPending}>
                {updateWorkMutation.isPending ? "Updating..." : "Update Work"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}