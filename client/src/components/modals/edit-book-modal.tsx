import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useWorks } from "@/hooks/use-works";
import { useUpdateBook } from "@/hooks/use-books";
import { useToast } from "@/hooks/use-toast";
import { insertBookSchema, type InsertBook, type BookWithDetails, formatAuthorName, bookTypes } from "@shared/schema";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface EditBookModalProps {
  book: BookWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditBookModal({ book, isOpen, onClose }: EditBookModalProps) {
  const { data: works } = useWorks();
  const updateBookMutation = useUpdateBook();
  const { toast } = useToast();

  const form = useForm<InsertBook>({
    resolver: zodResolver(insertBookSchema),
    defaultValues: {
      description: book?.description || "",
      isbn: book?.isbn || "",
      publicationDate: book?.publicationDate || "",
      location: book?.location || "",
      type: book?.type || "Full Size",
      workId: book?.workId || 0,
    },
  });

  // Update form values when book changes
  React.useEffect(() => {
    if (book) {
      form.reset({
        description: book.description || "",
        isbn: book.isbn || "",
        publicationDate: book.publicationDate || "",
        location: book.location || "",
        type: book.type || "Full Size",
        workId: book.workId,
      });
    }
  }, [book, form]);

  const onSubmit = async (data: InsertBook) => {
    if (!book) return;
    
    try {
      await updateBookMutation.mutateAsync({ id: book.id, book: data });
      toast({
        title: "Success",
        description: "Book updated successfully",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update book",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Book</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="workId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Work *</FormLabel>
                  <FormControl>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a work" />
                      </SelectTrigger>
                      <SelectContent>
                        {works?.map((work) => (
                          <SelectItem key={work.id} value={work.id.toString()}>
                            {work.title} {work.authors && work.authors.length > 0 && `- ${work.authors.map(a => formatAuthorName(a)).join(", ")}`}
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
              name="isbn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ISBN (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter ISBN" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="publicationDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Publication Year</FormLabel>
                  <FormControl>
                    <Input placeholder="YYYY" maxLength={4} {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select book type" />
                      </SelectTrigger>
                      <SelectContent>
                        {bookTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter book description" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter book location (e.g., Library, Shelf A3, etc.)" 
                      maxLength={80}
                      {...field} 
                      value={field.value || ""} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateBookMutation.isPending}>
                {updateBookMutation.isPending ? "Updating..." : "Update Book"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}