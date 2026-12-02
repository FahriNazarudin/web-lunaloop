import { Router } from "express";
import ProductController from "../controllers/ProductController.js";
import {
  authentication,
  optionalAuthentication,
} from "../middlewares/authentication.js";
import { authorization } from "../middlewares/authorization.js";
import { uploadImage } from "../middlewares/upload.js";

export const products = Router();

products.get("/", optionalAuthentication, ProductController.getProduct);
products.get("/:id/image", ProductController.getProductImage);
products.get("/:id", optionalAuthentication, ProductController.getProductById);
products.post(
  "/",
  authentication,
  authorization,
  uploadImage,
  ProductController.postProduct,
);

products.put(
  "/:id",
  authentication,
  authorization,
  uploadImage,
  ProductController.putProduct,
);
products.delete(
  "/:id",
  authentication,
  authorization,
  ProductController.deleteProduct,
);
products.patch(
  "/:id/reactivate",
  authentication,
  authorization,
  ProductController.reactivateProduct,
);
