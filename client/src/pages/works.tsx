import { useState } from "react";
import { FileText, Edit, Trash2, Search } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchWorks, useDeleteWork } from "@/hooks/use-works";
import { useToast } from "@/hooks/use-toast";
import AddWorkModal from "@/components/modals/add-work-modal";
import EditWorkModal from "@/components/modals/edit-work-modal";
import type { WorkWithDetails, Author } from "@shared/schema";

// Format author name for Works: "Last Name, First Name Middle Name Extra"
function formatAuthorNameForWorks(author: Author): string {
  const parts = [author.lastName + ","];
  if (author.firstName) parts.push(author.firstName);
  if (author.middleName) parts.push(author.middleName);
  if (author.extra) parts.push(author.extra);
  return parts.join(' ');
}

export default function Works() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingWork, setEditingWork] = useState<WorkWithDetails | null>(null);
  const [searchText, setSearchText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: searchResults, isLoading: searchLoading } = useSearchWorks(searchQuery);
  const deleteWorkMutation = useDeleteWork();
  const { toast } = useToast();

  const handleEditWork = (work: WorkWithDetails) => {
    setEditingWork(work);
    setShowEditModal(true);
  };

  const handleDeleteWork = async (id: number, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deleteWorkMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Work deleted successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete work",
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
        title="Works" 
        breadcrumb={["Works"]}
        onAddNew={() => setShowAddModal(true)}
        showAddButton={true}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Input
                placeholder="Enter title to search..."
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
                        <TableHead>Work</TableHead>
                        <TableHead>Authors</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Series</TableHead>
                        <TableHead>Copyright Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {searchResults?.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No works found with title starting with "{searchQuery}".
                          </TableCell>
                        </TableRow>
                      ) : (
                        searchResults?.map((work) => (
                          <TableRow key={work.id} className="hover:bg-accent">
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-12 bg-muted rounded flex items-center justify-center">
                                  <FileText className="w-4 h-4 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{work.title}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {work.authors && work.authors.length > 0 ? (
                                  work.authors.map((author) => (
                                    <Badge key={author.id} variant="outline" className="text-xs">
                                      {formatAuthorNameForWorks(author)}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground text-sm">No authors</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              {work.category && (
                                <Badge variant="secondary">
                                  {work.category.name}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {work.series ? (
                                <div className="flex flex-col space-y-1">
                                  <Badge variant="outline" className="text-xs w-fit">
                                    {work.series.title}
                                  </Badge>
                                  {work.seriesPosition && (
                                    <span className="text-xs text-muted-foreground">
                                      #{work.seriesPosition}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {work.copyrightDate || "—"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  className="text-muted-foreground hover:text-foreground"
                                  onClick={() => handleEditWork(work)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  className="text-muted-foreground hover:text-destructive"
                                  onClick={() => handleDeleteWork(work.id, work.title)}
                                  disabled={deleteWorkMutation.isPending}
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
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Search for Works</p>
                <p>Enter a title prefix in the search box above to find works.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddWorkModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
      />
      <EditWorkModal 
        work={editingWork}
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setEditingWork(null);
        }} 
      />
    </>
  );
}