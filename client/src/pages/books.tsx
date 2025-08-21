import { useState } from "react";
import { Book, Edit, Trash2, Eye, Plus } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooks, useDeleteBook } from "@/hooks/use-books";
import { useCategories } from "@/hooks/use-categories";
import { useToast } from "@/hooks/use-toast";
import AddBookModal from "@/components/modals/add-book-modal";
import EditBookModal from "@/components/modals/edit-book-modal";
import type { BookWithDetails } from "@shared/schema";

export default function Books() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBook, setEditingBook] = useState<BookWithDetails | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");

  const { data: books, isLoading: booksLoading } = useBooks(searchQuery);
  const { data: categories } = useCategories();
  const deleteBookMutation = useDeleteBook();
  const { toast } = useToast();

  const handleViewBook = (book: BookWithDetails) => {
    setEditingBook(book);
    setShowEditModal(true);
  };

  const handleEditBook = (book: BookWithDetails) => {
    setEditingBook(book);
    setShowEditModal(true);
  };

  const handleDeleteBook = async (id: number, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deleteBookMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Book deleted successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete book",
          variant: "destructive",
        });
      }
    }
  };

  // Filter and sort books
  const filteredBooks = books?.filter(book => {
    if (categoryFilter === "all") return true;
    return book.work?.category?.name === categoryFilter;
  }) || [];

  const sortedBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case "title":
        const titleA = a.work?.title || "";
        const titleB = b.work?.title || "";
        return titleA.localeCompare(titleB);
      case "author":
        const authorA = a.work?.authors?.[0] ? `${a.work.authors[0].firstName} ${a.work.authors[0].lastName}` : "";
        const authorB = b.work?.authors?.[0] ? `${b.work.authors[0].firstName} ${b.work.authors[0].lastName}` : "";
        return authorA.localeCompare(authorB);
      case "oldest":
        return a.id - b.id;
      case "newest":
      default:
        return b.id - a.id;
    }
  });

  return (
    <>
      <TopBar 
        title="Books" 
        breadcrumb={["Books"]}
        onSearch={setSearchQuery}
        onAddNew={() => setShowAddModal(true)}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>All Books</CardTitle>
              <div className="flex items-center space-x-4">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="title">Title A-Z</SelectItem>
                    <SelectItem value="author">Author A-Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {booksLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Book</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>ISBN</TableHead>
                    <TableHead>Publication Year</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedBooks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? "No books found matching your search." : "No books found. Add your first book to get started!"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedBooks.map((book) => (
                      <TableRow key={book.id} className="hover:bg-accent">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-12 bg-muted rounded flex items-center justify-center">
                              <Book className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{book.work?.title || "Unknown Title"}</p>
                              {book.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {book.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {book.work?.authors && book.work.authors.length > 0 ? (
                            book.work.authors.map(author => `${author.firstName} ${author.lastName}`).join(", ")
                          ) : (
                            "Unknown Author"
                          )}
                        </TableCell>
                        <TableCell>
                          {book.work?.category && (
                            <Badge variant="secondary">
                              {book.work.category.name}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {book.type || "Full Size"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {book.location || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground font-mono text-xs">
                          {book.isbn || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {book.publicationDate || "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-primary hover:text-primary/80"
                              onClick={() => handleViewBook(book)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => handleEditBook(book)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteBook(book.id, book.work?.title || "this book")}
                              disabled={deleteBookMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <AddBookModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
      />
      <EditBookModal 
        book={editingBook}
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setEditingBook(null);
        }} 
      />
    </>
  );
}
