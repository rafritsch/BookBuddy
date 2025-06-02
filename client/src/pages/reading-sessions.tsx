import { useState } from "react";
import { Bookmark, Edit, Trash2, Clock, CheckCircle, Play } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useReadingSessions, useDeleteReadingSession } from "@/hooks/use-reading-sessions";
import { useToast } from "@/hooks/use-toast";
import AddReadingSessionModal from "@/components/modals/add-reading-session-modal";
import EditReadingSessionModal from "@/components/modals/edit-reading-session-modal";
import type { ReadingSessionWithDetails } from "@shared/schema";

export default function ReadingSessions() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSession, setEditingSession] = useState<ReadingSessionWithDetails | null>(null);

  const { data: sessions, isLoading: sessionsLoading } = useReadingSessions();
  const deleteSessionMutation = useDeleteReadingSession();
  const { toast } = useToast();

  const handleEditSession = (session: ReadingSessionWithDetails) => {
    setEditingSession(session);
    setShowEditModal(true);
  };

  const handleDeleteSession = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this reading session?")) {
      try {
        await deleteSessionMutation.mutateAsync(id);
        toast({
          title: "Success",
          description: "Reading session deleted successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete reading session",
          variant: "destructive",
        });
      }
    }
  };

  const getProgressPercentage = (session: any) => {
    if (session.totalPages && session.progress) {
      return Math.round((session.progress / session.totalPages) * 100);
    }
    return session.progress || 0;
  };

  return (
    <>
      <TopBar 
        title="Reading Sessions" 
        breadcrumb={["Reading Sessions"]}
        onAddNew={() => setShowAddModal(true)}
        showAddButton={true}
      />

      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>All Reading Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {sessionsLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Book</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No reading sessions found. Start your first reading session to get started!
                      </TableCell>
                    </TableRow>
                  ) : (
                    sessions?.map((session) => (
                      <TableRow key={session.id} className="hover:bg-accent">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-12 bg-muted rounded flex items-center justify-center">
                              <Bookmark className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{session.book?.title}</p>
                              <p className="text-xs text-muted-foreground">{session.book?.author?.name}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>
                                {session.totalPages 
                                  ? `Page ${session.progress} of ${session.totalPages}`
                                  : `${session.progress}% complete`
                                }
                              </span>
                              <span>{getProgressPercentage(session)}%</span>
                            </div>
                            <Progress value={getProgressPercentage(session)} className="h-1.5" />
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(session.startDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={session.isCompleted ? "default" : "secondary"}>
                            {session.isCompleted ? (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Completed
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3 mr-1" />
                                In Progress
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-muted-foreground line-clamp-1 max-w-xs">
                            {session.notes || "No notes"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground"
                              onClick={() => handleEditSession(session)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteSession(session.id)}
                              disabled={deleteSessionMutation.isPending}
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

      <AddReadingSessionModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
      />
      <EditReadingSessionModal 
        session={editingSession}
        isOpen={showEditModal} 
        onClose={() => {
          setShowEditModal(false);
          setEditingSession(null);
        }} 
      />
    </>
  );
}
