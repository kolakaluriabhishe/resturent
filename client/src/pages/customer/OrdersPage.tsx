import { useOrders } from "@/hooks/use-orders";
import { BottomNav } from "@/components/Navigation";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Clock, CheckCircle2, ChefHat, Package } from "lucide-react";
import { motion } from "framer-motion";

export default function OrdersPage() {
  const { data: orders, isLoading } = useOrders();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'preparing': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'pending': return Clock;
      case 'preparing': return ChefHat;
      case 'completed': return CheckCircle2;
      default: return Package;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b px-6 py-4">
        <h1 className="text-2xl font-display font-bold">My Orders</h1>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : orders?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No orders found. Time to eat!
          </div>
        ) : (
          orders?.map((order) => {
            const StatusIcon = getStatusIcon(order.status);
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card p-5 rounded-xl border border-border/50 shadow-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs text-muted-foreground block mb-1">
                      {format(new Date(order.createdAt!), "MMM d, yyyy • h:mm a")}
                    </span>
                    <h3 className="font-bold text-lg">Order #{order.id}</h3>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border",
                    getStatusColor(order.status)
                  )}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </div>
                </div>

                <div className="flex justify-between items-end border-t pt-4">
                  <span className="text-sm font-medium text-muted-foreground">Total Amount</span>
                  <span className="font-mono font-bold text-lg">
                    ${(order.totalAmount * 1.08 / 100).toFixed(2)}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </main>

      <BottomNav />
    </div>
  );
}
