import { useState } from "react";
import { Book, UserPen, Bookmark, CheckCircle, ArrowUp, Clock, Plus, Eye, Edit, Trash2 } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import StatsCard from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooks } from "@/hooks/use-books";
import { useReadingSessions, useStats } from "@/hooks/use-reading-sessions";
import AddBookModal from "@/components/modals/add-book-modal";
import AddAuthorModal from "@/components/modals/add-author-modal";
import AddReadingSessionModal from "@/components/modals/add-reading-session-modal";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [showAddAuthorModal, setShowAddAuthorModal] = useState(false);
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);

  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: books, isLoading: booksLoading } = useBooks(searchQuery);
  const { data: currentSessions, isLoading: sessionsLoading } = useReadingSessions(undefined, true);

  const recentBooks = books?.slice(0, 3) || [];

  return (
    <>
      <TopBar 
        title="Dashboard" 
        breadcrumb={["Dashboard"]}
        onSearch={setSearchQuery}
        showAddButton={false}
      />

      <div className="p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <StatsCard
                title="Total Books"
                value={stats?.totalBooks || 0}
                change={`+${Math.floor((stats?.totalBooks || 0) * 0.1)} this month`}
                changeType="positive"
                icon={Book}
                iconBgColor="bg-primary/10"
              />
              <StatsCard
                title="Authors"
                value={stats?.totalAuthors || 0}
                change={`+${Math.floor((stats?.totalAuthors || 0) * 0.05)} this month`}
                changeType="positive"
                icon={UserPen}
                iconBgColor="bg-green-50"
              />
              <StatsCard
                title="Currently Reading"
                value={stats?.currentlyReading || 0}
                change={`${Math.floor((stats?.currentlyReading || 0) * 0.5)} due soon`}
                changeType="neutral"
                icon={Bookmark}
                iconBgColor="bg-orange-50"
              />
              <StatsCard
                title="Books Read"
                value={stats?.booksRead || 0}
                change={`+${Math.floor((stats?.booksRead || 0) * 0.15)} this month`}
                changeType="positive"
                icon={CheckCircle}
                iconBgColor="bg-purple-50"
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Books */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Books</CardTitle>
                  <Button variant="link" className="text-primary">
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {booksLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentBooks.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No books found. Add your first book to get started!
                      </div>
                    ) : (
                      recentBooks.map((book) => (
                        <div key={book.id} className="flex items-start space-x-4 p-4 hover:bg-accent rounded-lg transition-colors">
                          <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                            <Book className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-foreground truncate">{book.title}</h4>
                            <p className="text-sm text-muted-foreground">by {book.author?.name || "Unknown Author"}</p>
                            <div className="flex items-center space-x-4 mt-2">
                              {book.category && (
                                <Badge variant="secondary">
                                  {book.category.name}
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">Recently added</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button size="sm" variant="ghost">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Reading Activity & Quick Actions */}
          <div className="space-y-6">
            {/* Reading Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Reading Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {sessionsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {currentSessions?.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground">
                        No active reading sessions
                      </div>
                    ) : (
                      currentSessions?.slice(0, 2).map((session) => (
                        <div key={session.id} className="space-y-4">
                          <div className="flex items-start space-x-3">
                            <div className="bg-primary/10 rounded-full p-2 flex-shrink-0">
                              <Book className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground">{session.book?.title}</p>
                              <p className="text-xs text-muted-foreground">{session.book?.author?.name}</p>
                              <div className="mt-2">
                                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                  <span>
                                    {session.totalPages 
                                      ? `Page ${session.progress} of ${session.totalPages}`
                                      : `${session.progress}% complete`
                                    }
                                  </span>
                                  <span>
                                    {session.totalPages 
                                      ? `${Math.round((session.progress || 0) / (session.totalPages || 1) * 100)}%`
                                      : `${session.progress}%`
                                    }
                                  </span>
                                </div>
                                <Progress 
                                  value={
                                    session.totalPages 
                                      ? ((session.progress || 0) / (session.totalPages || 1)) * 100
                                      : session.progress || 0
                                  } 
                                  className="h-1.5" 
                                />
                              </div>
                              <p className="text-xs text-muted-foreground mt-2">
                                Started {new Date(session.startDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    <div className="pt-4 border-t border-border">
                      <Button variant="link" className="w-full text-primary">
                        View all reading sessions
                        <ArrowUp className="w-4 h-4 ml-1 rotate-45" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => setShowAddBookModal(true)}
                  >
                    <div className="bg-blue-50 rounded-full p-2 mr-3">
                      <Plus className="w-4 h-4 text-blue-600" />
                    </div>
                    Add New Book
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => setShowAddAuthorModal(true)}
                  >
                    <div className="bg-green-50 rounded-full p-2 mr-3">
                      <Plus className="w-4 h-4 text-green-600" />
                    </div>
                    Add New Author
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={() => setShowAddSessionModal(true)}
                  >
                    <div className="bg-orange-50 rounded-full p-2 mr-3">
                      <Clock className="w-4 h-4 text-orange-600" />
                    </div>
                    Start Reading Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* All Books Table */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>All Books</CardTitle>
                <div className="flex items-center space-x-4">
                  {/* Filters would go here */}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {booksLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Book</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>ISBN</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {books?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No books found. Add your first book to get started!
                        </TableCell>
                      </TableRow>
                    ) : (
                      books?.map((book) => (
                        <TableRow key={book.id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-12 bg-muted rounded flex items-center justify-center">
                                <Book className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">{book.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {book.publicationDate ? `Published ${book.publicationDate}` : "No publication date"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{book.author?.name || "Unknown Author"}</TableCell>
                          <TableCell>
                            {book.category && (
                              <Badge variant="secondary">
                                {book.category.name}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{book.isbn || "—"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">Available</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="ghost">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost">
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
      </div>

      <AddBookModal 
        isOpen={showAddBookModal} 
        onClose={() => setShowAddBookModal(false)} 
      />
      <AddAuthorModal 
        isOpen={showAddAuthorModal} 
        onClose={() => setShowAddAuthorModal(false)} 
      />
      <AddReadingSessionModal 
        isOpen={showAddSessionModal} 
        onClose={() => setShowAddSessionModal(false)} 
      />
    </>
  );
}
