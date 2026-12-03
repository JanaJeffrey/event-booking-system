
import mongoose from "mongoose";
import Category from "../models/Category";
import Event, { EventStatus } from "../models/Event";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../validators/category.validator";

export class CategoryError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = "CategoryError";
  }
}

const createSlug = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const handleDatabaseError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    throw new CategoryError(
      "A category with this name or slug already exists",
      409,
    );
  }

  throw error;
};

const getPublishedEventCounts = async (): Promise<
  Map<string, number>
> => {
  const results = await Event.aggregate<{
    _id: mongoose.Types.ObjectId;
    count: number;
  }>([
    {
      $match: {
        status: EventStatus.PUBLISHED,
        eventDate: { $gt: new Date() },
        category: { $type: "objectId" },
      },
    },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ]);

  return new Map(
    results.map((result) => [
      result._id.toString(),
      result.count,
    ]),
  );
};

// PUBLIC: Get active categories and their upcoming published event counts.
export const getActiveCategories = async () => {
  const [categories, eventCounts] = await Promise.all([
    Category.find({ isActive: true })
      .select("-__v")
      .sort({ name: 1 })
      .lean(),

    getPublishedEventCounts(),
  ]);

  return categories.map((category) => ({
    ...category,
    eventCount: eventCounts.get(category._id.toString()) ?? 0,
  }));
};

// ADMIN: Get all categories, including inactive ones.
export const getManagedCategories = async () => {
  const [categories, eventCounts] = await Promise.all([
    Category.find()
      .select("-__v")
      .sort({ name: 1 })
      .lean(),

    getPublishedEventCounts(),
  ]);

  return categories.map((category) => ({
    ...category,
    eventCount: eventCounts.get(category._id.toString()) ?? 0,
  }));
};

// ADMIN: Create a category.
export const createCategory = async (
  data: CreateCategoryInput,
) => {
  const slug = createSlug(data.name);

  if (!slug) {
    throw new CategoryError(
      "Category name must contain letters or numbers",
      400,
    );
  }

  try {
    const category = await Category.create({
      name: data.name,
      slug,
      description: data.description,
      imageUrl: data.imageUrl || undefined,
      isActive: true,
    });

    return category;
  } catch (error) {
    return handleDatabaseError(error);
  }
};

// ADMIN: Update a category.
export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput,
) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new CategoryError("Invalid category ID", 400);
  }

  const session = await mongoose.startSession();

  try {
    let updatedCategory: InstanceType<typeof Category> | null =
      null;

    await session.withTransaction(async () => {
      const category = await Category.findById(categoryId).session(
        session,
      );

      if (!category) {
        throw new CategoryError("Category not found", 404);
      }

      if (data.name !== undefined) {
        const newSlug = createSlug(data.name);

        if (!newSlug) {
          throw new CategoryError(
            "Category name must contain letters or numbers",
            400,
          );
        }

        category.name = data.name;
        category.slug = newSlug;
      }

      if (data.description !== undefined) {
        category.description = data.description;
      }

      if (data.imageUrl !== undefined) {
        category.imageUrl = data.imageUrl || undefined;
      }

      if (data.isActive !== undefined) {
        category.isActive = data.isActive;
      }

      await category.save({ session });
      updatedCategory = category;
    });

    if (!updatedCategory) {
      throw new CategoryError(
        "Unable to update category",
        500,
      );
    }

    return updatedCategory;
  } catch (error) {
    handleDatabaseError(error);
  } finally {
    await session.endSession();
  }
};

// ADMIN: Delete a category only when no events reference it.
export const deleteCategory = async (categoryId: string) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new CategoryError("Invalid category ID", 400);
  }

  const category = await Category.findById(categoryId);

  if (!category) {
    throw new CategoryError("Category not found", 404);
  }

  const linkedEvent = await Event.exists({
    category: category._id,
  });

  if (linkedEvent) {
    throw new CategoryError(
      "This category is assigned to events. Deactivate it instead of deleting it.",
      409,
    );
  }

  await category.deleteOne();

  return true;
};
