import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Edit } from "lucide-react";
import { insertAuthorSchema } from "@shared/schema";
import type { InsertAuthor, Author, WorkWithDetails } from "@shared/schema";
import { useWorksByAuthor } from "@/hooks/use-works";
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
import EditWorkModal from "@/components/modals/edit-work-modal";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface EditAuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  author?: Author;
}

export default function EditAuthorModal({ isOpen, onClose, author }: EditAuthorModalProps) {
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [showAddWorkModal, setShowAddWorkModal] = useState(false);
  const [showEditWorkModal, setShowEditWorkModal] = useState(false);
  const [editingWork, setEditingWork] = useState<WorkWithDetails | null>(null);
  const updateAuthorMutation = useUpdateAuthor();
  const { toast } = useToast();
  
  const { data: authorWorks, isLoading: worksLoading } = useWorksByAuthor(author?.id || 0);

  const handleEditWork = (work: WorkWithDetails) => {
    setEditingWork(work);
    setShowEditWorkModal(true);
  };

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

            {/* Works by Author Section */}
            {author && (
              <div className="pt-6 border-t border-border">
                <h4 className="text-sm font-medium mb-3">Works by this Author</h4>
                {worksLoading ? (
                  <div className="text-sm text-muted-foreground">Loading works...</div>
                ) : !authorWorks || authorWorks.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No works found for this author.</div>
                ) : (
                  <ScrollArea className="h-32 w-full border rounded-md">
                    <div className="p-3 space-y-2">
                      {authorWorks.slice(0, 10).map((work) => (
                        <div
                          key={work.id}
                          className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 cursor-pointer group"
                          onClick={() => handleEditWork(work)}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{work.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {work.copyrightDate && (
                                <span>{work.copyrightDate}</span>
                              )}
                              {work.category && (
                                <>
                                  {work.copyrightDate && " • "}
                                  <Badge variant="outline" className="text-xs">
                                    {work.category.name}
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                          <Edit className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                      {authorWorks.length > 10 && (
                        <div className="text-xs text-muted-foreground text-center py-1">
                          Showing first 10 of {authorWorks.length} works
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                )}
              </div>
            )}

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
      
      <EditWorkModal
        work={editingWork}
        isOpen={showEditWorkModal}
        onClose={() => {
          setShowEditWorkModal(false);
          setEditingWork(null);
        }}
      />
    </Dialog>
  );
}