import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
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
import { useUpdateAuthor } from "@/hooks/use-authors";
import { useToast } from "@/hooks/use-toast";
import ErrorDialog from "@/components/ui/error-dialog";
import AddWorkFromAuthorModal from "@/components/modals/add-work-from-author-modal";

interface EditAuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  author?: Author;
}

export default function EditAuthorModal({ isOpen, onClose, author }: EditAuthorModalProps) {
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [showAddWorkModal, setShowAddWorkModal] = useState(false);
  const updateAuthorMutation = useUpdateAuthor();
  const { toast } = useToast();

  const form = useForm<InsertAuthor>({
    resolver: zodResolver(insertAuthorSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      extra: "",
      comments: "",
    },
  });

  useEffect(() => {
    if (author) {
      form.reset({
        firstName: author.firstName || "",
        lastName: author.lastName || "",
        middleName: author.middleName || "",
        extra: author.extra || "",
        comments: author.comments || "",
      });
    }
  }, [author, form]);

  const onSubmit = async (data: InsertAuthor) => {
    if (!author) return;
    
    try {
      await updateAuthorMutation.mutateAsync({
        id: author.id,
        author: data,
      });
      toast({
        title: "Success",
        description: "Author updated successfully",
      });
      onClose();
    } catch (error: any) {
      // Check if this is a duplicate author error
      if (error?.message?.includes("already exists")) {
        setErrorMessage("An author with this name combination already exists. Please use a different name combination.");
        setShowErrorDialog(true);
      } else {
        toast({
          title: "Error",
          description: "Failed to update author",
          variant: "destructive",
        });
      }
    }
  };

  if (!author) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Author</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Author's last name"
                      maxLength={30}
                      {...field}
                    />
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
                    <Input
                      placeholder="Author's first name"
                      maxLength={30}
                      {...field}
                    />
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
                    <Input
                      placeholder="Author's middle name (optional)"
                      maxLength={30}
                      {...field}
                    />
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
                    <Input
                      placeholder="Jr., Sr., III, etc. (optional)"
                      maxLength={30}
                      {...field}
                    />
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
                      placeholder="Optional notes about the author"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-between items-center pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => setShowAddWorkModal(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Work
              </Button>
              
              <div className="flex space-x-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateAuthorMutation.isPending}>
                  {updateAuthorMutation.isPending ? "Updating..." : "Update Author"}
                </Button>
              </div>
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
      
      <AddWorkFromAuthorModal
        author={author}
        isOpen={showAddWorkModal}
        onClose={() => setShowAddWorkModal(false)}
      />
    </Dialog>
  );
}