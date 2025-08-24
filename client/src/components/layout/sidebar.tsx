import { Link, useLocation } from "wouter";
import { 
  Book, 
  BarChart3, 
  UserPen, 
  Tags, 
  Bookmark, 
  PieChart,
  FileText,
  Library
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: BarChart3 },
    { name: "Books", href: "/books", icon: Book },
    { name: "Works", href: "/works", icon: FileText },
    { name: "Authors", href: "/authors", icon: UserPen },
    { name: "Categories", href: "/categories", icon: Tags },
    { name: "Series", href: "/series", icon: Library },
    { name: "Reading Sessions", href: "/reading-sessions", icon: Bookmark },
    { name: "Reports", href: "/reports", icon: PieChart },
  ];

  return (
    <nav className="w-64 bg-card shadow-lg border-r border-border fixed h-full z-10">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="bg-primary rounded-lg p-2">
            <Book className="text-primary-foreground text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">LibraryTrack</h1>
            <p className="text-sm text-muted-foreground">Book Management</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <div
                    className={cn(
                      "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors font-medium cursor-pointer",
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
