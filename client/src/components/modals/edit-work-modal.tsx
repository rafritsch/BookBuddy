import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Plus, BookPlus, Edit } from "lucide-react";
import { useCategories } from "@/hooks/use-categories";
import { useSeries } from "@/hooks/use-series";
import { useAuthors } from "@/hooks/use-authors";
import { useUpdateWork } from "@/hooks/use-works";
import { useBooksByWork } from "@/hooks/use-books";
import { useToast } from "@/hooks/use-toast";
import { insertWorkSchema, type InsertWork, type WorkWithDetails, formatAuthorName, type Author } from "@shared/schema";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import AddBookFromWorkModal from "./add-book-from-work-modal";
import EditBookModal from "./edit-book-modal";

interface EditWorkModalProps {
  work: WorkWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
  onAddBook?: () => void;
}

export default function EditWorkModal({ work, isOpen, onClose, onAddBook }: EditWorkModalProps) {
  const { data: categories } = useCategories();
  const { data: series } = useSeries();
  const { data: authors } = useAuthors();
  const updateWorkMutation = useUpdateWork();
  const { data: workBooks } = useBooksByWork(work?.id || 0);
  const { toast } = useToast();
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<number[]>([]);
  const [authorSearchQuery, setAuthorSearchQuery] = useState("");
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<any>(null);
  const [showEditBookModal, setShowEditBookModal] = useState(false);

  const form = useForm<InsertWork>({
    resolver: zodResolver(insertWorkSchema),
    defaultValues: {
      title: work?.title || "",
      categoryId: work?.categoryId || 0,
      copyrightDate: work?.copyrightDate || "",
      seriesId: work?.seriesId || null,
      seriesPosition: work?.seriesPosition || null,
    },
  });

  React.useEffect(() => {
    if (work) {
      form.reset({
        title: work.title,
        categoryId: work.categoryId || 0,
        copyrightDate: work.copyrightDate || "",
        seriesId: work.seriesId || null,
        seriesPosition: work.seriesPosition || null,
      });
      setSelectedAuthorIds(work.authors?.map(a => a.id) || []);
    }
  }, [work, form]);

  // Get selected authors data
  const selectedAuthors = useMemo(() => {
    if (!authors) return [];
    return authors.filter(author => selectedAuthorIds.includes(author.id));
  }, [authors, selectedAuthorIds]);

  // Filter authors for search results
  const filteredAuthors = useMemo(() => {
    if (!authors || !authorSearchQuery.trim()) return [];
    
    const query = authorSearchQuery.toLowerCase().trim();
    return authors
      .filter(author => 
        // Search by last name primarily
        author.lastName.toLowerCase().includes(query) ||
        // Also search by first name
        author.firstName.toLowerCase().includes(query)
      )
      .filter(author => !selectedAuthorIds.includes(author.id)) // Exclude already selected
      .slice(0, 10); // Limit results
  }, [authors, authorSearchQuery, selectedAuthorIds]);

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
      setAuthorSearchQuery("");
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update work",
        variant: "destructive",
      });
    }
  };

  const handleRemoveAuthor = (authorId: number) => {
    setSelectedAuthorIds(prev => prev.filter(id => id !== authorId));
  };

  const handleAddAuthor = (author: Author) => {
    setSelectedAuthorIds(prev => [...prev, author.id]);
    setAuthorSearchQuery("");
  };

  const handleEditBook = (book: any) => {
    setEditingBook(book);
    setShowEditBookModal(true);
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="seriesId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Series (Optional)</FormLabel>
                    <Select 
                      value={field.value?.toString() || "none"} 
                      onValueChange={(value) => {
                        const seriesId = value === "none" ? null : parseInt(value);
                        field.onChange(seriesId);
                        // Reset series position when series changes
                        if (!seriesId) {
                          form.setValue("seriesPosition", null);
                        }
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a series" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No Series</SelectItem>
                        {series?.map((s) => (
                          <SelectItem key={s.id} value={s.id.toString()}>
                            {s.title}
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
                name="seriesPosition"
                render={({ field }) => {
                  const selectedSeriesId = form.watch("seriesId");
                  const isDisabled = !selectedSeriesId;
                  
                  return (
                    <FormItem>
                      <FormLabel>Series Position</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder={isDisabled ? "Select a series first" : "e.g., 1"}
                          disabled={isDisabled}
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>

            <div>
              <FormLabel>Authors *</FormLabel>
              
              {/* Currently Selected Authors */}
              <div className="mt-2 space-y-2">
                {selectedAuthors.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Selected authors:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedAuthors.map((author) => (
                        <Badge key={author.id} variant="secondary" className="flex items-center gap-2">
                          {formatAuthorName(author)}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => handleRemoveAuthor(author.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No authors selected. Please add at least one author.</p>
                )}
              </div>

              {/* Author Search Input */}
              <div className="mt-4">
                <div className="relative">
                  <Input
                    placeholder="Search authors by last name..."
                    value={authorSearchQuery}
                    onChange={(e) => setAuthorSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                  <Plus className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                
                {/* Search Results */}
                {filteredAuthors.length > 0 && (
                  <Card className="mt-2 max-h-48 overflow-y-auto">
                    <CardContent className="p-2">
                      <div className="space-y-1">
                        {filteredAuthors.map((author) => (
                          <Button
                            key={author.id}
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start h-auto p-2 text-left"
                            onClick={() => handleAddAuthor(author)}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="text-sm">{formatAuthorName(author)}</span>
                              <Plus className="h-3 w-3 text-muted-foreground" />
                            </div>
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {authorSearchQuery.trim() && filteredAuthors.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-2">No matching authors found</p>
                )}
              </div>
            </div>

            {/* Books List */}
            <div>
              <FormLabel>Books ({workBooks?.length || 0})</FormLabel>
              <p className="text-sm text-muted-foreground mt-1">
                Books currently matching this work (up to 3 displayed)
              </p>
              
              {workBooks && workBooks.length > 0 ? (
                <ScrollArea className="h-24 w-full border rounded-md mt-2">
                  <div className="p-2 space-y-2">
                    {workBooks.slice(0, 3).map((book) => (
                      <div
                        key={book.id}
                        className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 cursor-pointer group"
                        onClick={() => handleEditBook(book)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium">{book.type}</span>
                            {book.location && (
                              <>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-sm text-muted-foreground">{book.location}</span>
                              </>
                            )}
                            {book.description && (
                              <>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-sm text-muted-foreground">{book.description}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <Edit className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground mt-2 p-3 border rounded-md bg-muted/20">
                  No books found for this work
                </p>
              )}
            </div>

            <div className="flex justify-between pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onAddBook || (() => setShowAddBookModal(true))}
                className="flex items-center gap-2"
              >
                <BookPlus className="w-4 h-4" />
                Add Book
              </Button>
              <div className="flex space-x-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateWorkMutation.isPending}>
                  {updateWorkMutation.isPending ? "Updating..." : "Update Work"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
      
      {!onAddBook && (
        <AddBookFromWorkModal
          work={work}
          isOpen={showAddBookModal}
          onClose={() => setShowAddBookModal(false)}
        />
      )}
      
      <EditBookModal
        book={editingBook}
        isOpen={showEditBookModal}
        onClose={() => {
          setShowEditBookModal(false);
          setEditingBook(null);
        }}
      />
    </Dialog>
  );
}