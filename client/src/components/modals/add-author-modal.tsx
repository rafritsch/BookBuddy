import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAuthorSchema } from "@shared/schema";
import type { InsertAuthor, Author } from "@shared/schema";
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
import { useCreateAuthor } from "@/hooks/use-authors";
import { useToast } from "@/hooks/use-toast";
import ErrorDialog from "@/components/ui/error-dialog";

interface AddAuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorCreated?: (author: Author) => void;
  defaultLastName?: string;
}

export default function AddAuthorModal({ isOpen, onClose, onAuthorCreated, defaultLastName = "" }: AddAuthorModalProps) {
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const createAuthorMutation = useCreateAuthor();
  const { toast } = useToast();

  const form = useForm<InsertAuthor>({
    resolver: zodResolver(insertAuthorSchema),
    defaultValues: {
      firstName: "",
      lastName: defaultLastName,
      middleName: "",
      extra: "",
      comments: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.setValue("lastName", defaultLastName);
    }
  }, [isOpen, defaultLastName, form]);

  const onSubmit = async (data: InsertAuthor) => {
    try {
      const newAuthor = await createAuthorMutation.mutateAsync(data);
      toast({
        title: "Success",
        description: "Author added successfully",
      });
      form.reset();
      onClose();
      
      // Call the callback with the newly created author
      if (onAuthorCreated && newAuthor) {
        onAuthorCreated(newAuthor);
      }
    } catch (error: any) {
      // Check if this is a duplicate author error
      if (error?.message?.includes("already exists")) {
        setErrorMessage("An author with this name combination already exists. Please use a different name combination.");
        setShowErrorDialog(true);
      } else {
        toast({
          title: "Error",
          description: "Failed to add author",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Author</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter last name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter first name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="middleName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Middle Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter middle name" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="extra"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Extra</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter extra information" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments</FormLabel>
                  <FormControl>
                    <Textarea 
                      rows={4} 
                      placeholder="Enter comments..." 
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
              <Button type="submit" disabled={createAuthorMutation.isPending}>
                {createAuthorMutation.isPending ? "Adding..." : "Add Author"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={() => setShowErrorDialog(false)}
        title="Duplicate Author"
        message={errorMessage}
      />
    </Dialog>
  );
}
