import express from "express";
import Track from "../models/Track.js";
import User from "../models/User.js";
import Question from "../models/question.js";

const router = express.Router();

const ADMIN_LOGIN = "admin";
const ADMIN_PASS = "1234";

// Middleware
function isAuth(req, res, next) {
  if (req.session.auth) return next();
  res.redirect("/login");
}

// Login page
router.get("/login", (req, res) => {
  res.render("login");
});

// Login post
router.post("/login", (req, res) => {
  const { login, password } = req.body;

  if (login === ADMIN_LOGIN && password === ADMIN_PASS) {
    req.session.auth = true;
    res.redirect("/admin");
  } else {
    res.send("Login yoki parol xato");
  }
});

// Dashboard
router.get("/admin", isAuth, async (req, res) => {
  const tracks = await Track.find();
  const users = await User.find();
  const questions = await Question.find();
  res.render("dashboard", { tracks, users, questions });
});

// Tracking qo‘shish
router.post("/add-track", isAuth, async (req, res) => {
  await Track.create({
    code: req.body.code,
    status: "qabul qilindi"
  });
  res.redirect("/admin");
});

// Tracking o‘chirish
router.get("/delete-track/:id", isAuth, async (req, res) => {
  await Track.findByIdAndDelete(req.params.id);
  res.redirect("/admin");
});

export default router;