import { useState } from "react";
import { Book, UserPen, Bookmark, CheckCircle, ArrowUp, Clock, Plus } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import StatsCard from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useReadingSessions, useStats } from "@/hooks/use-reading-sessions";
import { useBookDefaults } from "@/contexts/book-defaults-context";
import { bookTypes } from "@shared/schema";
import AddBookModal from "@/components/modals/add-book-modal";
import AddAuthorModal from "@/components/modals/add-author-modal";
import AddReadingSessionModal from "@/components/modals/add-reading-session-modal";

export default function Dashboard() {
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [showAddAuthorModal, setShowAddAuthorModal] = useState(false);
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);

  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: currentSessions, isLoading: sessionsLoading } = useReadingSessions(undefined, true);
  const { defaultLocation, defaultType, setDefaultLocation, setDefaultType } = useBookDefaults();

  return (
    <>
      <TopBar 
        title="Dashboard" 
        breadcrumb={["Dashboard"]}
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
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Books by Type</CardTitle>
                  <Book className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {stats?.booksByType && Object.keys(stats.booksByType).length > 0 ? (
                      Object.entries(stats.booksByType)
                        .sort(([, a], [, b]) => b - a)
                        .slice(0, 4)
                        .map(([type, count]) => (
                          <div key={type} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{type}</span>
                            <span className="font-medium">{count}</span>
                          </div>
                        ))
                    ) : (
                      <div className="text-sm text-muted-foreground">No books added yet</div>
                    )}
                    <div className="pt-2 border-t">
                      <div className="flex items-center justify-between text-sm font-medium">
                        <span>Total</span>
                        <span>{stats?.totalBooks || 0}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Book Defaults */}
          <Card>
            <CardHeader>
              <CardTitle>Book Defaults</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultLocation" data-testid="label-default-location">Default Location</Label>
                  <Input
                    id="defaultLocation"
                    data-testid="input-default-location"
                    placeholder="e.g., Unit: 25 Shelf: 4"
                    value={defaultLocation}
                    onChange={(e) => setDefaultLocation(e.target.value)}
                    maxLength={80}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultType" data-testid="label-default-type">Default Type</Label>
                  <Select
                    value={defaultType}
                    onValueChange={(value) => setDefaultType(value as typeof bookTypes[number])}
                  >
                    <SelectTrigger id="defaultType" data-testid="select-default-type">
                      <SelectValue placeholder="Select default book type" />
                    </SelectTrigger>
                    <SelectContent>
                      {bookTypes.map((type) => (
                        <SelectItem key={type} value={type} data-testid={`option-type-${type}`}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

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
