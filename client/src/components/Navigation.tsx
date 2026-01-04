import { Link, useLocation } from "wouter";
import { Home, ShoppingBag, User, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { AnimatePresence, motion } from "framer-motion";

export function BottomNav() {
  const [location] = useLocation();
  const items = useCart((state) => state.items);
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const links = [
    { href: "/menu", icon: UtensilsCrossed, label: "Menu" },
    { href: "/orders", icon: ShoppingBag, label: "Orders" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background/80 backdrop-blur-lg px-6 py-3 pb-6 md:hidden z-50">
      <nav className="flex justify-between items-center max-w-sm mx-auto">
        <Link href="/" className={cn(
          "flex flex-col items-center gap-1 text-xs font-medium transition-colors",
          location === "/" ? "text-primary" : "text-muted-foreground hover:text-foreground"
        )}>
          <Home className="w-6 h-6" />
          <span>Home</span>
        </Link>
        
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={cn(
            "flex flex-col items-center gap-1 text-xs font-medium transition-colors relative",
            location === link.href ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}>
            <link.icon className="w-6 h-6" />
            <span>{link.label}</span>
          </Link>
        ))}

        <Link href="/cart" className={cn(
          "flex flex-col items-center gap-1 text-xs font-medium transition-colors relative",
          location === "/cart" ? "text-primary" : "text-muted-foreground hover:text-foreground"
        )}>
          <div className="relative">
            <ShoppingBag className="w-6 h-6" />
            <AnimatePresence>
              {itemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-bold"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <span>Cart</span>
        </Link>
      </nav>
    </div>
  );
}

export function AdminSidebar() {
  const [location] = useLocation();
  
  const links = [
    { href: "/admin/dashboard", label: "Dashboard", icon: Home },
    { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/reviews", label: "Reviews", icon: User },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card h-screen sticky top-0 p-6">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <UtensilsCrossed className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight">FoodAdmin</span>
      </div>

      <nav className="space-y-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
            location === link.href 
              ? "bg-primary/10 text-primary" 
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}>
            <link.icon className="w-5 h-5" />
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
