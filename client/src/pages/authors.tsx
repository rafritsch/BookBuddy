import { useState } from "react";
import { UserPen, Edit, Trash2, Plus } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthors, useDeleteAuthor } from "@/hooks/use-authors";
import { useToast } from "@/hooks/use-toast";
import AddAuthorModal from "@/components/modals/add-author-modal";
import EditAuthorModal from "@/components/modals/edit-author-modal";
import type { Author } from "@shared/schema";
import { formatAuthorName } from "@shared/schema";

export default function Authors() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);

  const { data: authors, isLoading: authorsLoading } = useAuthors();
  const deleteAuthorMutation = useDeleteAuthor();
  const { toast } = useToast();

  const handleEditAuthor = (author: Author) => {
    setEditingAuthor(author);
    setShowEditModal(true);
  };

  const handleAuthorCreated = (newAuthor: Author) => {
    // Open the edit modal for the newly created author
    setEditingAuthor(newAuthor);
    setShowEditModal(true);
  };

  const handleDeleteAuthor = async (id: number, author: Author) => {
    const name = formatAuthorName(author);
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteAuthorMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Author deleted successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete author",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
      <TopBar 
        title="Authors" 
        breadcrumb={["Authors"]}
        onAddNew={() => setShowAddModal(true)}
        showAddButton={true}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>All Authors</CardTitle>
          </CardHeader>
          <CardContent>
            {authorsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Author</TableHead>
                    <TableHead>Comments</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {authors?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        No authors found. Add your first author to get started!
                      </TableCell>
                    </TableRow>
                  ) : (
                    authors?.map((author) => (
                      <TableRow key={author.id} className="hover:bg-accent">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                              <UserPen className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{formatAuthorName(author)}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-muted-foreground line-clamp-2 max-w-md">
                            {author.comments || "No comments available"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => handleEditAuthor(author)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteAuthor(author.id, author)}
                              disabled={deleteAuthorMutation.isPending}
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

      <AddAuthorModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)}
        onAuthorCreated={handleAuthorCreated}
      />
      <EditAuthorModal 
        author={editingAuthor}
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setEditingAuthor(null);
        }} 
      />
    </>
  );
}
