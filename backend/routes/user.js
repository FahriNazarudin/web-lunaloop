import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "../controllers/UserController.js";

export const users = Router();

users.route("/").get(listUsers).post(createUser);
users.route("/:id").get(getUser).patch(updateUser).delete(deleteUser);
