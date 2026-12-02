import { Router } from "express";
import {
  createProduct,
  listProducts,
  productDetail,
  productImage,
} from "../controllers/ProductController.js";
import { authentication } from "../middlewares/authentication.js";
import { authorization } from "../middlewares/authorization.js";
import { uploadImage } from "../middlewares/upload.js";

export const products = Router();
products.get("/", listProducts);
products.get("/:id/image", productImage);
products.get("/:id", productDetail);
products.post("/", authentication, authorization, uploadImage, createProduct);
