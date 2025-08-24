import { useState } from "react";
import { Library, Edit, Trash2 } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeries, useDeleteSeries } from "@/hooks/use-series";
import { useToast } from "@/hooks/use-toast";
import AddSeriesModal from "@/components/modals/add-series-modal";
import EditSeriesModal from "@/components/modals/edit-series-modal";
import type { Series } from "@shared/schema";

export default function SeriesPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSeries, setEditingSeries] = useState<Series | null>(null);

  const { data: series, isLoading: seriesLoading } = useSeries();
  const deleteSeriesMutation = useDeleteSeries();
  const { toast } = useToast();

  const handleEditSeries = (series: Series) => {
    setEditingSeries(series);
    setShowEditModal(true);
  };

  const handleDeleteSeries = async (id: number, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deleteSeriesMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Series deleted successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete series",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
      <TopBar 
        title="Series" 
        breadcrumb={["Series"]}
        onAddNew={() => setShowAddModal(true)}
        showAddButton={true}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>All Series</CardTitle>
          </CardHeader>
          <CardContent>
            {seriesLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Series</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!series || series.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        No series found. Add your first series to get started!
                      </TableCell>
                    </TableRow>
                  ) : (
                    series.map((seriesItem) => (
                      <TableRow key={seriesItem.id} className="hover:bg-accent">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                              <Library className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{seriesItem.title}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-md">
                          <p className="truncate">{seriesItem.notes || "—"}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => handleEditSeries(seriesItem)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteSeries(seriesItem.id, seriesItem.title)}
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

      <AddSeriesModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
      />
      <EditSeriesModal 
        series={editingSeries}
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setEditingSeries(null);
        }} 
      />
    </>
  );
}