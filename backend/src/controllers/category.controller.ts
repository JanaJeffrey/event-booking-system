
import { Request, Response, NextFunction } from "express";

import {
  getActiveCategories,
  getManagedCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/category.service";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator";

// PUBLIC: Get active categories.
export const getAll = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categories = await getActiveCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Get all categories.
export const getAllManaged = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categories = await getManagedCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Create category.
export const create = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = createCategorySchema.parse(req.body);
    const category = await createCategory(data);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Update category.
export const update = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = updateCategorySchema.parse(req.body);
    const category = await updateCategory(
      String(req.params.categoryId),
      data,
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Delete category.
export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await deleteCategory(String(req.params.categoryId));

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
