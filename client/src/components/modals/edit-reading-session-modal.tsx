import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBooks } from "@/hooks/use-books";
import { useUpdateReadingSession } from "@/hooks/use-reading-sessions";
import { useToast } from "@/hooks/use-toast";
import { insertReadingSessionSchema, type InsertReadingSession, type ReadingSessionWithDetails, formatAuthorName } from "@shared/schema";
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

interface EditReadingSessionModalProps {
  session: ReadingSessionWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditReadingSessionModal({ session, isOpen, onClose }: EditReadingSessionModalProps) {
  const { data: books } = useBooks();
  const updateSessionMutation = useUpdateReadingSession();
  const { toast } = useToast();

  const form = useForm<InsertReadingSession>({
    resolver: zodResolver(insertReadingSessionSchema),
    defaultValues: {
      bookId: session?.bookId || 0,
      startDate: session?.startDate || new Date(),
      endDate: session?.endDate || undefined,
      progress: session?.progress || 0,
      totalPages: session?.totalPages || undefined,
      notes: session?.notes || "",
      isCompleted: session?.isCompleted || false,
    },
  });

  React.useEffect(() => {
    if (session) {
      form.reset({
        bookId: session.bookId,
        startDate: session.startDate,
        endDate: session.endDate || undefined,
        progress: session.progress || 0,
        totalPages: session.totalPages || undefined,
        notes: session.notes || "",
        isCompleted: session.isCompleted || false,
      });
    }
  }, [session, form]);

  const onSubmit = async (data: InsertReadingSession) => {
    if (!session) return;
    
    try {
      // Ensure bookId is valid
      if (!data.bookId || data.bookId === 0) {
        toast({
          title: "Error", 
          description: "Please select a book",
          variant: "destructive",
        });
        return;
      }

      // Convert string date to Date object if needed and set other fields
      const sessionData = {
        ...data,
        startDate: typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate,
        endDate: null,
        progress: 0,
        totalPages: null,
        isCompleted: false,
      };

      await updateSessionMutation.mutateAsync({ id: session.id, session: sessionData });
      toast({
        title: "Success",
        description: "Reading session updated successfully",
      });
      form.reset();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update reading session",
        variant: "destructive",
      });
    }
  };

  if (!session) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Reading Session</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="bookId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Book *</FormLabel>
                  <Select 
                    value={field.value?.toString() || ""} 
                    onValueChange={(value) => field.onChange(parseInt(value))}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a book" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {books?.map((book) => (
                        <SelectItem key={book.id} value={book.id.toString()}>
                          {book.title} {book.author && `by ${formatAuthorName(book.author)}`}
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
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <FormControl>
                    <Input 
                      type="datetime-local" 
                      {...field}
                      value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ""}
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                    />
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
                      rows={3} 
                      placeholder="Add notes about your reading session..." 
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-4 pt-6 border-t border-border">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateSessionMutation.isPending}>
                {updateSessionMutation.isPending ? "Updating..." : "Update Session"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}