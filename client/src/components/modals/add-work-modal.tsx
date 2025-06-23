import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Plus } from "lucide-react";
import { useCategories } from "@/hooks/use-categories";
import { useAuthors } from "@/hooks/use-authors";
import { useCreateWork } from "@/hooks/use-works";
import { useToast } from "@/hooks/use-toast";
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

interface AddWorkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddWorkModal({ isOpen, onClose }: AddWorkModalProps) {
  const { data: categories } = useCategories();
  const { data: authors } = useAuthors();
  const createWorkMutation = useCreateWork();
  const { toast } = useToast();
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<number[]>([]);
  const [authorSearchQuery, setAuthorSearchQuery] = useState("");

  const form = useForm<InsertWork>({
    resolver: zodResolver(insertWorkSchema),
    defaultValues: {
      title: "",
      categoryId: 0,
      copyrightDate: "",
    },
  });

  const onSubmit = async (data: InsertWork) => {
    try {
      if (selectedAuthorIds.length === 0) {
        toast({
          title: "Error",
          description: "Please select at least one author",
          variant: "destructive",
        });
        return;
      }

      await createWorkMutation.mutateAsync({ work: data, authorIds: selectedAuthorIds });
      toast({
        title: "Success",
        description: "Work added successfully",
      });
      form.reset();
      setSelectedAuthorIds([]);
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add work",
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Work</DialogTitle>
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
              <Button type="submit" disabled={createWorkMutation.isPending}>
                {createWorkMutation.isPending ? "Adding..." : "Add Work"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}