import { Router } from "express";
import ProductController from "../controllers/ProductController.js";
import { authentication } from "../middlewares/authentication.js";
import { authorization } from "../middlewares/authorization.js";
import { uploadImage } from "../middlewares/upload.js";

export const products = Router();

products.get("/", ProductController.getProduct);
products.get("/:id/image", ProductController.getProductImage);
products.get("/:id", ProductController.getProductById);
products.post(
  "/",
  authentication,
  authorization,
  uploadImage,
  ProductController.postProduct,
);
