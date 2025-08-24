import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Plus } from "lucide-react";
import { useCategories } from "@/hooks/use-categories";
import { useSeries } from "@/hooks/use-series";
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
  const { data: series } = useSeries();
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
      seriesId: null,
      seriesPosition: null,
    },
  });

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
      form.reset({
        title: "",
        categoryId: 0,
        copyrightDate: "",
        seriesId: null,
        seriesPosition: null,
      });
      setSelectedAuthorIds([]);
      setAuthorSearchQuery("");
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add work",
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