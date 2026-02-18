import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import session from "express-session";
import adminRoutes from "./routes/admin.js";
import { bot } from "./bot.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: "kargo_secret",
  resave: false,
  saveUninitialized: true
}));

app.use("/", adminRoutes);

app.post(`/bot${process.env.TOKEN}`, (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

app.listen(3000, () => {
  console.log("Server ishlayapti 🚀");
});