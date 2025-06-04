import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertReadingSessionSchema, formatAuthorName } from "@shared/schema";
import type { InsertReadingSession } from "@shared/schema";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateReadingSession } from "@/hooks/use-reading-sessions";
import { useBooks } from "@/hooks/use-books";
import { useToast } from "@/hooks/use-toast";

interface AddReadingSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddReadingSessionModal({ isOpen, onClose }: AddReadingSessionModalProps) {
  const createSessionMutation = useCreateReadingSession();
  const { data: books } = useBooks();
  const { toast } = useToast();

  const form = useForm<InsertReadingSession>({
    resolver: zodResolver(insertReadingSessionSchema),
    defaultValues: {
      bookId: 0,
      startDate: new Date(),
      endDate: undefined,
      progress: 0,
      totalPages: undefined,
      notes: "",
      isCompleted: false,
    },
  });

  const onSubmit = async (data: InsertReadingSession) => {
    try {
      console.log("Form data before submission:", data);
      
      // Ensure bookId is valid
      if (!data.bookId || data.bookId === 0) {
        toast({
          title: "Error", 
          description: "Please select a book",
          variant: "destructive",
        });
        return;
      }

      // Convert string date to Date object if needed
      const sessionData = {
        ...data,
        startDate: typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate,
        endDate: null,
        progress: 0,
        totalPages: null,
        isCompleted: false,
      };

      await createSessionMutation.mutateAsync(sessionData);
      toast({
        title: "Success",
        description: "Reading session added successfully",
      });
      form.reset();
      onClose();
    } catch (error) {
      console.error("Reading session submission error:", error);
      toast({
        title: "Error",
        description: "Failed to add reading session",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Start New Reading Session</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="bookId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Book *</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value ? field.value.toString() : ""}>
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
              <Button type="submit" disabled={createSessionMutation.isPending}>
                {createSessionMutation.isPending ? "Adding..." : "Start Session"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
