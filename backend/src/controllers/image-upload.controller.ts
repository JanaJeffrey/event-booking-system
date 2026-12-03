import { Request, Response } from "express";
import { Readable } from "stream";
import cloudinary from "../config/cloudinary";

export const uploadEventImage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
      return;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "evently/events",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
        transformation: [
          {
            width: 2000,
            height: 1200,
            crop: "limit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);

          res.status(502).json({
            success: false,
            message: "Image upload failed. Please try again.",
          });
          return;
        }

        res.status(201).json({
          success: true,
          message: "Image uploaded successfully.",
          data: {
            imageUrl: result.secure_url,
            publicId: result.public_id,
          },
        });
      }
    );

    Readable.from(req.file.buffer).pipe(uploadStream);
  } catch (error) {
    console.error("Image upload controller error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to upload image.",
    });
  }
};