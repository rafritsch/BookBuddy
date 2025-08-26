import { useState } from "react";
import { Book, Edit, Trash2, Eye, Search } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchBooksByWorkTitle, useDeleteBook } from "@/hooks/use-books";
import { useToast } from "@/hooks/use-toast";
import AddBookModal from "@/components/modals/add-book-modal";
import EditBookModal from "@/components/modals/edit-book-modal";
import type { BookWithDetails } from "@shared/schema";

export default function Books() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBook, setEditingBook] = useState<BookWithDetails | null>(null);
  const [searchText, setSearchText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: searchResults, isLoading: searchLoading } = useSearchBooksByWorkTitle(searchQuery);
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

  const handleSearch = () => {
    setSearchQuery(searchText.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <>
      <TopBar 
        title="Books" 
        breadcrumb={["Books"]}
        onAddNew={() => setShowAddModal(true)}
        showAddButton={true}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>Books</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Input
                placeholder="Enter work title to search..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={!searchText.trim()}>
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>

            {searchQuery && (
              <>
                {searchLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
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
                      {searchResults?.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            No books found with work title starting with "{searchQuery}".
                          </TableCell>
                        </TableRow>
                      ) : (
                        searchResults?.map((book) => (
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
              </>
            )}

            {!searchQuery && (
              <div className="text-center py-12 text-muted-foreground">
                <Book className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Search for Books</p>
                <p>Enter a work title prefix in the search box above to find books.</p>
              </div>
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
