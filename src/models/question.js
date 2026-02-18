import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema({
  chatId: Number,
  question: String,
  answer: String,
  status: { type: String, default: "kutmoqda" }
});

export default mongoose.model("Question", QuestionSchema);