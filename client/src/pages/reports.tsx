import { PieChart, BarChart3, TrendingUp, Book, Clock } from "lucide-react";
import TopBar from "@/components/layout/top-bar";
import StatsCard from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStats } from "@/hooks/use-reading-sessions";
import { useBooks } from "@/hooks/use-books";
import { useCategories } from "@/hooks/use-categories";

export default function Reports() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: books, isLoading: booksLoading } = useBooks();
  const { data: categories } = useCategories();

  // Calculate category distribution
  const categoryStats = categories?.map(category => {
    const bookCount = books?.filter(book => book.categoryId === category.id).length || 0;
    return {
      name: category.name,
      count: bookCount,
      percentage: books?.length ? Math.round((bookCount / books.length) * 100) : 0
    };
  }).filter(stat => stat.count > 0) || [];

  return (
    <>
      <TopBar 
        title="Reports" 
        breadcrumb={["Reports"]}
        showAddButton={false}
      />

      <div className="p-8">
        {/* Overview Stats */}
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
                icon={Book}
                iconBgColor="bg-primary/10"
              />
              <StatsCard
                title="Authors"
                value={stats?.totalAuthors || 0}
                icon={BarChart3}
                iconBgColor="bg-green-50"
              />
              <StatsCard
                title="Currently Reading"
                value={stats?.currentlyReading || 0}
                icon={Clock}
                iconBgColor="bg-orange-50"
              />
              <StatsCard
                title="Books Completed"
                value={stats?.booksRead || 0}
                icon={TrendingUp}
                iconBgColor="bg-purple-50"
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Books by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {booksLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {categoryStats.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No books found to generate category statistics
                    </div>
                  ) : (
                    categoryStats.map((stat, index) => (
                      <div key={stat.name} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: `hsl(${(index * 60) % 360}, 70%, 50%)` }}
                          />
                          <span className="text-sm font-medium">{stat.name}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">{stat.count} books</span>
                          <span className="text-sm font-medium">{stat.percentage}%</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reading Progress Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Reading Progress Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Total Books Read</p>
                      <p className="text-2xl font-bold text-primary">{stats?.booksRead || 0}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-primary" />
                  </div>

                  <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Currently Reading</p>
                      <p className="text-2xl font-bold text-orange-600">{stats?.currentlyReading || 0}</p>
                    </div>
                    <Clock className="w-8 h-8 text-orange-600" />
                  </div>

                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Total Collection</p>
                      <p className="text-2xl font-bold text-green-600">{stats?.totalBooks || 0}</p>
                    </div>
                    <Book className="w-8 h-8 text-green-600" />
                  </div>

                  {stats && stats.totalBooks > 0 && (
                    <div className="pt-4 border-t border-border">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Completion Rate</p>
                        <p className="text-lg font-semibold">
                          {Math.round(((stats.booksRead || 0) / stats.totalBooks) * 100)}%
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Monthly Reading Goal */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Reading Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-accent rounded-lg">
                <p className="text-sm text-muted-foreground">Average Books per Author</p>
                <p className="text-2xl font-bold">
                  {stats && stats.totalAuthors > 0 
                    ? Math.round((stats.totalBooks || 0) / stats.totalAuthors * 10) / 10
                    : 0
                  }
                </p>
              </div>
              
              <div className="text-center p-6 bg-accent rounded-lg">
                <p className="text-sm text-muted-foreground">Reading Success Rate</p>
                <p className="text-2xl font-bold">
                  {stats && stats.totalBooks > 0 
                    ? Math.round(((stats.booksRead || 0) / stats.totalBooks) * 100)
                    : 0
                  }%
                </p>
              </div>
              
              <div className="text-center p-6 bg-accent rounded-lg">
                <p className="text-sm text-muted-foreground">Categories Explored</p>
                <p className="text-2xl font-bold">{categories?.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
