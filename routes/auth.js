import { Router } from "express";
import {
  showLoginPage,
  showRegisterPage,
  postRegister,
  postLogin,
  postLogout,
} from "../controllers/authController.js";

const router = Router();

router.get("/login", showLoginPage);
router.get("/register", showRegisterPage);
router.post("/login", postLogin);
router.post("/register", postRegister);
router.post("/logout", postLogout);

export default router;