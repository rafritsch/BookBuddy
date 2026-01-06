import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBook } from "@/hooks/use-books";
import { useToast } from "@/hooks/use-toast";
import { useBookDefaults } from "@/contexts/book-defaults-context";
import { insertBookSchema, type InsertBook, type WorkWithDetails, formatAuthorName, bookTypes } from "@shared/schema";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddBookFromWorkModalProps {
  work: WorkWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddBookFromWorkModal({ work, isOpen, onClose }: AddBookFromWorkModalProps) {
  const createBookMutation = useCreateBook();
  const { toast } = useToast();
  const { defaultLocation, defaultType } = useBookDefaults();

  const form = useForm<InsertBook>({
    resolver: zodResolver(insertBookSchema),
    defaultValues: {
      isbn: "",
      publicationDate: "",
      description: "",
      location: defaultLocation,
      type: defaultType,
      workId: work?.id || 0,
    },
  });

  useEffect(() => {
    if (work) {
      form.setValue("workId", work.id);
    }
  }, [work, form]);

  useEffect(() => {
    if (isOpen) {
      form.setValue("location", defaultLocation);
      form.setValue("type", defaultType);
    }
  }, [isOpen, defaultLocation, defaultType, form]);

  const onSubmit = async (data: InsertBook) => {
    if (!work) return;
    
    try {
      await createBookMutation.mutateAsync(data);
      toast({
        title: "Success",
        description: "Book added successfully",
      });
      form.reset({
        isbn: "",
        publicationDate: "", 
        description: "",
        location: defaultLocation,
        type: defaultType,
        workId: work.id,
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add book",
        variant: "destructive",
      });
    }
  };

  if (!work) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Book from Work</DialogTitle>
        </DialogHeader>
        
        {/* Display work information */}
        <Card className="bg-muted/50">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Title</p>
                <p className="font-medium">{work.title}</p>
              </div>
              {work.authors && work.authors.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {work.authors.length === 1 ? "Author" : "Authors"}
                  </p>
                  <p className="text-sm">
                    {work.authors.map(author => formatAuthorName(author)).join(", ")}
                  </p>
                </div>
              )}
              {work.category && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Category</p>
                  <p className="text-sm">{work.category.name}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <Textarea 
                      placeholder="Enter book description (differences from the work)" 
                      {...field} 
                      value={field.value || ""} 
                    />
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

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createBookMutation.isPending}>
                {createBookMutation.isPending ? "Adding..." : "Add Book"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}