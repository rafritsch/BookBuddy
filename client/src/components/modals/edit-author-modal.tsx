import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateAuthor } from "@/hooks/use-authors";
import { useToast } from "@/hooks/use-toast";
import { insertAuthorSchema, type InsertAuthor, type Author } from "@shared/schema";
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

interface EditAuthorModalProps {
  author: Author | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditAuthorModal({ author, isOpen, onClose }: EditAuthorModalProps) {
  const updateAuthorMutation = useUpdateAuthor();
  const { toast } = useToast();

  const form = useForm<InsertAuthor>({
    resolver: zodResolver(insertAuthorSchema),
    defaultValues: {
      firstName: author?.firstName || "",
      lastName: author?.lastName || "",
      middleName: author?.middleName || "",
      extra: author?.extra || "",
      comments: author?.comments || "",
    },
  });

  React.useEffect(() => {
    if (author) {
      form.reset({
        firstName: author.firstName,
        lastName: author.lastName,
        middleName: author.middleName || "",
        extra: author.extra || "",
        comments: author.comments || "",
      });
    }
  }, [author, form]);

  const onSubmit = async (data: InsertAuthor) => {
    if (!author) return;
    
    try {
      await updateAuthorMutation.mutateAsync({ id: author.id, author: data });
      toast({
        title: "Success",
        description: "Author updated successfully",
      });
      form.reset();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update author",
        variant: "destructive",
      });
    }
  };

  if (!author) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Author</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter first name" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter last name" {...field} value={field.value || ""} />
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
              <Button type="submit" disabled={updateAuthorMutation.isPending}>
                {updateAuthorMutation.isPending ? "Updating..." : "Update Author"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}