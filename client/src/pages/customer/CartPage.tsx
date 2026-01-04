import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { BottomNav } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { toast } from "@/hooks/use-toast";

export default function CartPage() {
  const { items, updateQuantity, removeItem, total, clearCart } = useCart();
  const createOrder = useCreateOrder();
  const [, setLocation] = useLocation();

  const handleCheckout = () => {
    createOrder.mutate(
      {
        items: items.map(item => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity
        }))
      },
      {
        onSuccess: (order) => {
          clearCart();
          toast({
            title: "Order Placed!",
            description: "We are preparing your food now.",
          });
          setLocation(`/orders/${order.id}`);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Something went wrong. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <Trash2 className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-display font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Looks like you haven't added any dishes yet.</p>
        <Button onClick={() => setLocation('/menu')} size="lg" className="rounded-full">
          Browse Menu
        </Button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b px-6 py-4">
        <h1 className="text-2xl font-display font-bold">Your Order</h1>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-6">
        <AnimatePresence>
          {items.map(({ menuItem, quantity }) => (
            <motion.div 
              key={menuItem.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-4 bg-card p-4 rounded-xl border border-border/50 shadow-sm"
            >
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted shrink-0">
                {menuItem.image && (
                  <img src={menuItem.image} alt={menuItem.name} className="w-full h-full object-cover" />
                )}
              </div>
              
              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold">{menuItem.name}</h3>
                  <p className="font-mono font-bold">${(menuItem.price * quantity / 100).toFixed(2)}</p>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-1">
                    <button 
                      onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white shadow-sm hover:scale-105 transition-transform"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-semibold w-4 text-center">{quantity}</span>
                    <button 
                      onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white shadow-sm hover:scale-105 transition-transform"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(menuItem.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="space-y-4 pt-6">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>${(total() / 100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax (8%)</span>
            <span>${(total() * 0.08 / 100).toFixed(2)}</span>
          </div>
          <div className="h-px bg-border" />
          <div className="flex justify-between text-xl font-bold font-display">
            <span>Total</span>
            <span>${(total() * 1.08 / 100).toFixed(2)}</span>
          </div>
        </div>

        <Button 
          onClick={handleCheckout} 
          disabled={createOrder.isPending}
          className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/25 mt-6"
        >
          {createOrder.isPending ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Placing Order...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Checkout <ArrowRight className="w-5 h-5" />
            </span>
          )}
        </Button>
      </main>

      <BottomNav />
    </div>
  );
}
