import { type MenuItem } from "@shared/schema";
import { Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { motion } from "framer-motion";
import { toast } from "@/hooks/use-toast";

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const addItem = useCart((state) => state.addItem);

  const handleAdd = () => {
    addItem(item);
    toast({
      title: "Added to cart",
      description: `${item.name} has been added to your order.`,
      duration: 2000,
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-card rounded-2xl p-3 border border-border/50 shadow-sm hover:shadow-md hover:border-border transition-all duration-300"
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted mb-3">
        {item.image ? (
          <img 
            src={item.image} 
            alt={item.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
            No Image
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-display font-bold text-lg leading-tight line-clamp-2">
            {item.name}
          </h3>
          <span className="font-mono font-semibold text-primary shrink-0">
            ${(item.price / 100).toFixed(2)}
          </span>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-2 h-10">
          {item.description}
        </p>

        <button 
          onClick={handleAdd}
          className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground text-secondary-foreground font-semibold transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Add to Order
        </button>
      </div>
    </motion.div>
  );
}
