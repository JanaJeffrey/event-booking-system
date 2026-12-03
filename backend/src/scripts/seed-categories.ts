
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/database";
import Category from "../models/Category";

const categories = [
  {
    name: "Music & Concerts",
    slug: "music-concerts",
    description:
      "Discover live music performances, concerts, festivals and unforgettable musical experiences.",
    imageUrl:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Business",
    slug: "business",
    description:
      "Explore business conferences, networking events, workshops and professional gatherings.",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Arts & Culture",
    slug: "arts-culture",
    description:
      "Experience creative exhibitions, cultural celebrations, art showcases and performances.",
    imageUrl:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Food & Drink",
    slug: "food-drink",
    description:
      "Discover food festivals, culinary experiences, tasting events and dining experiences.",
    imageUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Sports",
    slug: "sports",
    description:
      "Find sporting competitions, tournaments, fitness events and exciting sporting experiences.",
    imageUrl:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=85",
  },
  {
    name: "Lifestyle",
    slug: "lifestyle",
    description:
      "Explore social gatherings, outdoor experiences, lifestyle events and leisure activities.",
    imageUrl:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85",
  },
];

const seedCategories = async (): Promise<void> => {
  try {
    await connectDB();

    let created = 0;
    let updated = 0;

    for (const categoryData of categories) {
      const result = await Category.updateOne(
        { slug: categoryData.slug },
        {
          $set: {
            name: categoryData.name,
            description: categoryData.description,
            imageUrl: categoryData.imageUrl,
          },
          $setOnInsert: {
            slug: categoryData.slug,
            isActive: true,
          },
        },
        { upsert: true },
      );

      if (result.upsertedCount > 0) {
        console.log(`Created: ${categoryData.name}`);
        created++;
      } else {
        console.log(`Updated: ${categoryData.name}`);
        updated++;
      }
    }

    console.log("\n-----------------------------------");
    console.log("CATEGORY SEEDING COMPLETED");
    console.log(`Created: ${created}`);
    console.log(`Updated: ${updated}`);
    console.log("-----------------------------------");
  } catch (error) {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();
