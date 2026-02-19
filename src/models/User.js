import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  chatId: Number,
  phone: String,
  address: String,
  passport: String,
  username: String,
});

export default mongoose.model("User", UserSchema);