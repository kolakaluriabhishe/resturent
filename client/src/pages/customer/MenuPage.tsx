import { useCategories, useMenuItems } from "@/hooks/use-menu";
import { BottomNav } from "@/components/Navigation";
import { MenuItemCard } from "@/components/MenuItemCard";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const { data: menuItems, isLoading: isMenuLoading } = useMenuItems(selectedCategory ?? undefined);

  // Client-side search filtering
  const filteredItems = menuItems?.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b px-4 py-4 md:px-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl font-display font-bold">Our Menu</h1>
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <span className="font-bold text-primary">JD</span>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search dishes..." 
              className="pl-10 bg-muted/50 border-transparent focus:bg-background h-11 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Categories */}
      <div className="sticky top-[120px] z-20 bg-background pt-2 pb-4 px-4 overflow-x-auto">
        <div className="max-w-4xl mx-auto flex gap-2 min-w-max">
          <button
            onClick={() => setSelectedCategory(null)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 border",
              selectedCategory === null 
                ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
            )}
          >
            All
          </button>
          {isCategoriesLoading ? (
            <>
              {[1, 2, 3].map(i => (
                <div key={i} className="w-20 h-9 bg-muted animate-pulse rounded-full" />
              ))}
            </>
          ) : (
            categories?.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(String(cat.id))}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 border",
                  selectedCategory === String(cat.id)
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                    : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
                )}
              >
                {cat.name}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Menu Grid */}
      <main className="px-4 md:px-8 max-w-4xl mx-auto pt-4">
        {isMenuLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading menu...</p>
          </div>
        ) : filteredItems?.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl font-semibold text-muted-foreground">No items found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems?.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
