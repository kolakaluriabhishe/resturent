import { AdminSidebar } from "@/components/Navigation";
import { useCategories, useCreateCategory, useMenuItems, useCreateMenuItem } from "@/hooks/use-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMenuItemSchema } from "@shared/schema";

export default function AdminMenu() {
  const { data: categories } = useCategories();
  const { data: items } = useMenuItems();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredItems = selectedCategory === "all" 
    ? items 
    : items?.filter(item => String(item.categoryId) === selectedCategory);

  return (
    <div className="flex min-h-screen bg-muted/20">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Menu Management</h1>
            <p className="text-muted-foreground">Add, edit, and organize your dishes</p>
          </div>
          <div className="flex gap-3">
             <CreateCategoryDialog />
             <CreateItemDialog categories={categories || []} />
          </div>
        </header>

        <Tabs defaultValue="all" onValueChange={setSelectedCategory} className="space-y-6">
          <TabsList className="bg-background border border-border/50 p-1 h-auto flex-wrap justify-start">
            <TabsTrigger value="all" className="rounded-md px-4 py-2">All Items</TabsTrigger>
            {categories?.map(cat => (
              <TabsTrigger key={cat.id} value={String(cat.id)} className="rounded-md px-4 py-2">
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems?.map(item => (
              <Card key={item.id} className="overflow-hidden group hover:shadow-md transition-all">
                <div className="aspect-video w-full bg-muted relative">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button size="icon" variant="secondary" className="rounded-full">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="destructive" className="rounded-full">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold line-clamp-1">{item.name}</h3>
                    <span className="font-mono text-sm">${(item.price / 100).toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Tabs>
      </main>
    </div>
  );
}

function CreateItemDialog({ categories }: { categories: any[] }) {
  const [open, setOpen] = useState(false);
  const createItem = useCreateMenuItem();
  
  const form = useForm<z.infer<typeof insertMenuItemSchema>>({
    resolver: zodResolver(insertMenuItemSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      image: "",
      categoryId: categories[0]?.id || 0,
      isAvailable: true
    }
  });

  const onSubmit = (data: z.infer<typeof insertMenuItemSchema>) => {
    createItem.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Add Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Dish</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input {...form.register("name")} placeholder="e.g. Truffle Burger" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input {...form.register("description")} placeholder="Ingredients and details..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price (cents)</Label>
              <Input type="number" {...form.register("price", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...form.register("categoryId", { valueAsNumber: true })}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Image URL</Label>
            <Input {...form.register("image")} placeholder="https://..." />
          </div>
          <Button type="submit" className="w-full" disabled={createItem.isPending}>
            {createItem.isPending ? "Creating..." : "Create Dish"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreateCategoryDialog() {
  const [open, setOpen] = useState(false);
  const createCategory = useCreateCategory();
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCategory.mutate({ name, slug: name.toLowerCase().replace(/\s+/g, '-'), image: "" }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Plus className="w-4 h-4" /> Add Category
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Category Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Burgers, Drinks" />
          </div>
          <Button type="submit" className="w-full" disabled={createCategory.isPending}>
            {createCategory.isPending ? "Creating..." : "Create Category"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
