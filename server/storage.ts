import { db } from "./db";
import {
  users, categories, menuItems, orders, orderItems, reviews,
  type User, type Category, type MenuItem, type Order, type OrderItem, type Review,
  type CreateCategoryRequest, type CreateMenuItemRequest, type CreateOrderRequest, type CreateReviewRequest
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User (from Auth)
  // We use authStorage for users now, so we can remove user methods here or delegate
  
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: CreateCategoryRequest): Promise<Category>;

  // Menu Items
  getMenuItems(categoryId?: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: CreateMenuItemRequest): Promise<MenuItem>;
  updateMenuItem(id: number, updates: Partial<CreateMenuItemRequest>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: number): Promise<void>;

  // Orders
  getOrders(): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] })[]>;
  getOrder(id: number): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] }) | undefined>;
  createOrder(userId: string, items: CreateOrderRequest['items']): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;

  // Reviews
  getReviews(): Promise<Review[]>;
  createReview(review: CreateReviewRequest): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(category: CreateCategoryRequest): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async getMenuItems(categoryId?: number): Promise<MenuItem[]> {
    if (categoryId) {
      return await db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
    }
    return await db.select().from(menuItems);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createMenuItem(item: CreateMenuItemRequest): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values(item).returning();
    return newItem;
  }

  async updateMenuItem(id: number, updates: Partial<CreateMenuItemRequest>): Promise<MenuItem | undefined> {
    const [updated] = await db.update(menuItems).set(updates).where(eq(menuItems.id, id)).returning();
    return updated;
  }

  async deleteMenuItem(id: number): Promise<void> {
    await db.delete(menuItems).where(eq(menuItems.id, id));
  }

  async getOrders(): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] })[]> {
    // We removed user relation from Order in schema update because User is in different table (auth schema)
    // So we just fetch items
    const results = await db.query.orders.findMany({
      with: {
        items: {
          with: {
            menuItem: true
          }
        }
      },
      orderBy: [desc(orders.createdAt)]
    });
    return results;
  }

  async getOrder(id: number): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] }) | undefined> {
    const result = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        items: {
          with: {
            menuItem: true
          }
        }
      }
    });
    return result;
  }

  async createOrder(userId: string, items: CreateOrderRequest['items']): Promise<Order> {
    return await db.transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const [menuItem] = await tx.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
        if (!menuItem) throw new Error(`Menu item ${item.menuItemId} not found`);
        
        totalAmount += menuItem.price * item.quantity;
        orderItemsData.push({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: menuItem.price
        });
      }

      const [newOrder] = await tx.insert(orders).values({
        userId, // Now string
        totalAmount,
        status: "pending"
      }).returning();

      for (const itemData of orderItemsData) {
        await tx.insert(orderItems).values({
          orderId: newOrder.id,
          ...itemData
        });
      }

      return newOrder;
    });
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
    return updated;
  }

  async getReviews(): Promise<Review[]> {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: CreateReviewRequest): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }
}

export const storage = new DatabaseStorage();
