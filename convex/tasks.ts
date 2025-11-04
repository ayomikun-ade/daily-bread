import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Query: Get all tasks
export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").collect();
  },
});

// Mutation: Create a new task
export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    isCompleted: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      isCompleted: args.isCompleted ?? false,
    });
  },
});

// Mutation: Update a task
export const update = mutation({
  args: {
    id: v.id("tasks"),
    isCompleted: v.boolean(),
    title: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;

    const fieldsToUpdate = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    if (Object.keys(fieldsToUpdate).length === 0) {
      throw new Error("No fields to update");
    }

    await ctx.db.patch(id, fieldsToUpdate);
    return await ctx.db.get(id);
  },
});

// Mutation: Delete a task
export const deleteTask = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

// Mutation: Clear all completed tasks
export const clearCompleted = mutation({
  args: {},
  handler: async (ctx) => {
    const completedTasks = await ctx.db
      .query("tasks")
      .filter((q) => q.eq(q.field("isCompleted"), true))
      .collect();

    await Promise.all(completedTasks.map((task) => ctx.db.delete(task._id)));

    return completedTasks.length;
  },
});
