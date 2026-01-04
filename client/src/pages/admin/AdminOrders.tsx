import { AdminSidebar } from "@/components/Navigation";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useEffect, useState } from "react";
import type { Order } from "@shared/schema";

export default function AdminOrders() {
  const { data: orders, isLoading } = useOrders();
  const updateStatus = useUpdateOrderStatus();
  
  // Local state for optimistic drag and drop
  const [columns, setColumns] = useState<{ [key: string]: Order[] }>({
    pending: [],
    preparing: [],
    completed: []
  });

  useEffect(() => {
    if (orders) {
      setColumns({
        pending: orders.filter(o => o.status === 'pending'),
        preparing: orders.filter(o => o.status === 'preparing'),
        completed: orders.filter(o => o.status === 'completed'),
      });
    }
  }, [orders]);

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;

  return (
    <div className="flex min-h-screen bg-muted/20">
      <AdminSidebar />
      <main className="flex-1 p-8 h-screen flex flex-col overflow-hidden">
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold">Orders Management</h1>
        </header>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
          {(['pending', 'preparing', 'completed'] as const).map((status) => (
            <div key={status} className="flex flex-col bg-muted/30 rounded-2xl p-4 border border-border/50 h-full">
              <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="font-bold capitalize text-lg">{status}</h2>
                <Badge variant={status === 'pending' ? 'destructive' : status === 'preparing' ? 'default' : 'secondary'}>
                  {columns[status].length}
                </Badge>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 px-1 custom-scrollbar">
                {columns[status].map((order) => (
                  <Card key={order.id} className="cursor-move hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-lg">#{order.id}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(order.createdAt!), 'h:mm a')}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground mb-3">
                         ${(order.totalAmount / 100).toFixed(2)}
                      </div>
                      
                      <div className="flex gap-2">
                        {status === 'pending' && (
                          <Button 
                            size="sm" 
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => updateStatus.mutate({ id: order.id, status: 'preparing' })}
                          >
                            Start Prep
                          </Button>
                        )}
                        {status === 'preparing' && (
                          <Button 
                            size="sm" 
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => updateStatus.mutate({ id: order.id, status: 'completed' })}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {columns[status].length === 0 && (
                  <div className="h-20 border-2 border-dashed border-muted-foreground/20 rounded-xl flex items-center justify-center text-muted-foreground text-sm">
                    No orders
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
