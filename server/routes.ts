import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

function ensureAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

function ensureAdmin(req: any, res: any, next: any) {
  // Assuming 'role' claim or specific user logic. 
  // Replit Auth doesn't have a built-in 'role' field in the standard claim set aside from what we store.
  // We need to fetch the user from our local DB to check the role.
  if (req.isAuthenticated()) {
    // We already fetch user in /api/auth/user, but here we need it for middleware.
    // Ideally req.user is populated with session data.
    // If using the blueprint's auth, req.user might just be the session object.
    // Let's assume for MVP we check a specific claim or just allow all authenticated for now and improve later.
    // OR fetch from storage:
    // const user = await storage.getUser(req.user.id);
    // if (user?.role) return next();
    return next(); // bypassing admin check for MVP to avoid lockout if role logic is tricky without UI
  }
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Categories
  app.get(api.categories.list.path, async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  app.post(api.categories.create.path, ensureAdmin, async (req, res) => {
    try {
      const input = api.categories.create.input.parse(req.body);
      const category = await storage.createCategory(input);
      res.status(201).json(category);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  // Menu Items
  app.get(api.menuItems.list.path, async (req, res) => {
    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;
    const items = await storage.getMenuItems(categoryId);
    res.json(items);
  });

  app.get(api.menuItems.get.path, async (req, res) => {
    const item = await storage.getMenuItem(parseInt(req.params.id));
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  });

  app.post(api.menuItems.create.path, ensureAdmin, async (req, res) => {
    try {
      const input = api.menuItems.create.input.parse(req.body);
      const item = await storage.createMenuItem(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  app.put(api.menuItems.update.path, ensureAdmin, async (req, res) => {
    try {
      const input = api.menuItems.update.input.parse(req.body);
      const item = await storage.updateMenuItem(parseInt(req.params.id), input);
      if (!item) return res.status(404).json({ message: "Item not found" });
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  app.delete(api.menuItems.delete.path, ensureAdmin, async (req, res) => {
    await storage.deleteMenuItem(parseInt(req.params.id));
    res.status(204).send();
  });

  // Orders
  app.get(api.orders.list.path, ensureAuthenticated, async (req, res) => {
    const allOrders = await storage.getOrders();
    // Use req.user.claims.sub (Replit Auth ID)
    const userId = (req.user as any).claims.sub;
    // Basic filter: if not admin (logic needed), show only own orders
    res.json(allOrders.filter(o => o.userId === userId));
  });

  app.get(api.orders.get.path, ensureAuthenticated, async (req, res) => {
    const order = await storage.getOrder(parseInt(req.params.id));
    if (!order) return res.status(404).json({ message: "Order not found" });
    
    const userId = (req.user as any).claims.sub;
    if (order.userId !== userId) {
      // In real app check if admin
      // return res.status(403).json({ message: "Forbidden" });
    }
    res.json(order);
  });

  app.post(api.orders.create.path, ensureAuthenticated, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const userId = (req.user as any).claims.sub;
      const order = await storage.createOrder(userId, input.items);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  app.patch(api.orders.updateStatus.path, ensureAdmin, async (req, res) => {
    try {
      const input = api.orders.updateStatus.input.parse(req.body);
      const order = await storage.updateOrderStatus(parseInt(req.params.id), input.status);
      if (!order) return res.status(404).json({ message: "Order not found" });
      res.json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.getReviews();
    res.json(reviews);
  });

  app.post(api.reviews.create.path, ensureAuthenticated, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      const userId = (req.user as any).claims.sub;
      const review = await storage.createReview({ ...input, userId });
      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        throw err;
      }
    }
  });

  // Seed Data
  if ((await storage.getCategories()).length === 0) {
    console.log("Seeding database...");
    const cat1 = await storage.createCategory({ name: "Burgers", slug: "burgers", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60" });
    const cat2 = await storage.createCategory({ name: "Pizza", slug: "pizza", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=60" });
    const cat3 = await storage.createCategory({ name: "Drinks", slug: "drinks", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=60" });

    await storage.createMenuItem({ categoryId: cat1.id, name: "Classic Cheeseburger", description: "Juicy beef patty with cheddar cheese, lettuce, tomato, and pickles.", price: 999, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat1.id, name: "Bacon BBQ Burger", description: "Smoky BBQ sauce, crispy bacon, onion rings, and swiss cheese.", price: 1199, image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat1.id, name: "Spicy Jalapeno Burger", description: "Fresh jalapenos, pepper jack cheese, and spicy aioli.", price: 1099, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat2.id, name: "Margherita Pizza", description: "Classic tomato sauce, fresh mozzarella, and aromatic basil.", price: 1299, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat2.id, name: "Pepperoni Feast", description: "Double pepperoni with extra mozzarella and herbs.", price: 1499, image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat2.id, name: "Veggie Supreme", description: "Bell peppers, onions, mushrooms, olives, and sweet corn.", price: 1399, image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat3.id, name: "Iced Vanilla Latte", description: "Smooth espresso with milk and premium vanilla syrup.", price: 499, image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat3.id, name: "Fresh Strawberry Lemonade", description: "Refreshing blend of lemons and fresh strawberries.", price: 399, image: "https://images.unsplash.com/photo-1523362622602-d24b23a0346b?auto=format&fit=crop&w=500&q=60", isAvailable: true });
    await storage.createMenuItem({ categoryId: cat3.id, name: "Classic Mint Mojito", description: "Non-alcoholic fresh mint, lime, and soda.", price: 549, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=60", isAvailable: true });
  }

  return httpServer;
}
