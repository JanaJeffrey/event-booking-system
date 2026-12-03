
import "dotenv/config";

import mongoose from "mongoose";

import connectDB from "../config/database";
import User, { UserRole, UserStatus } from "../models/User";
import Event, { EventStatus } from "../models/Event";
import Category from "../models/Category";

const events = [
  {
    title: "The Grand Music Experience",
    description:
      "Experience an exciting evening of live music, entertainment and unforgettable performances at the Eko Convention Centre.",
    category: "Music & Concerts",
    venue: "Eko Convention Centre, Lagos",
    eventDate: new Date("2026-12-12T18:00:00+01:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=85",
    ticketTypes: [
      {
        name: "Regular",
        description: "General event admission.",
        price: 15000,
        totalQuantity: 100,
        availableQuantity: 100,
      },
    ],
  },
  {
    title: "The Creative Minds Conference",
    description:
      "A gathering for creative professionals, entrepreneurs and innovators to exchange ideas and explore new opportunities.",
    category: "Business",
    venue: "Landmark Centre, Lagos",
    eventDate: new Date("2026-12-19T10:00:00+01:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85",
    ticketTypes: [
      {
        name: "Standard",
        description: "Standard conference admission.",
        price: 25000,
        totalQuantity: 100,
        availableQuantity: 100,
      },
    ],
  },
  {
    title: "An Evening Under the Stars",
    description:
      "Enjoy a memorable evening outdoors with an atmosphere designed for relaxation, connection and shared experiences.",
    category: "Lifestyle",
    venue: "Jabi Lake, Abuja",
    eventDate: new Date("2026-12-27T17:30:00+01:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85",
    ticketTypes: [
      {
        name: "General Admission",
        description: "Admission to the event.",
        price: 10000,
        totalQuantity: 100,
        availableQuantity: 100,
      },
    ],
  },
];

const seedEvents = async (): Promise<void> => {
  try {
    const organizerEmail = process.env.SEED_ORGANIZER_EMAIL
      ?.trim()
      .toLowerCase();

    if (!organizerEmail) {
      throw new Error(
        "SEED_ORGANIZER_EMAIL must be configured in your backend .env file.",
      );
    }

    await connectDB();

    const organizer = await User.findOne({
      email: organizerEmail,
      role: UserRole.ORGANIZER,
      status: UserStatus.ACTIVE,
    });

    if (!organizer) {
      throw new Error(
        "Active seed organizer not found. Run the organizer seed script first.",
      );
    }

    let createdCount = 0;
    let skippedCount = 0;

    for (const eventData of events) {
      if (eventData.eventDate <= new Date()) {
        console.log(`Skipped expired event: ${eventData.title}`);
        skippedCount++;
        continue;
      }

      const category = await Category.findOne({
        name: eventData.category,
        isActive: true,
      });

      if (!category) {
        throw new Error(
          `Category "${eventData.category}" was not found or is inactive.`,
        );
      }

      const existingEvent = await Event.findOne({
        organizer: organizer._id,
        title: eventData.title,
      });

      if (existingEvent) {
        if (
          existingEvent.category?.toString() !==
          category._id.toString()
        ) {
          existingEvent.category = category._id;
          await existingEvent.save();

          console.log(`Repaired category: ${eventData.title}`);
        } else {
          console.log(
            `Already exists and correctly linked: ${eventData.title}`,
          );
        }

        skippedCount++;
        continue;
      }

      await Event.create({
        ...eventData,
        category: category._id,
        organizer: organizer._id,
        status: EventStatus.PUBLISHED,
      });

      console.log(`Created: ${eventData.title}`);
      createdCount++;
    }

    console.log("\n-----------------------------------");
    console.log("EVENT SEEDING COMPLETED");
    console.log(`Created: ${createdCount}`);
    console.log(`Skipped: ${skippedCount}`);
    console.log("-----------------------------------");
  } catch (error) {
    console.error("Event seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedEvents();
