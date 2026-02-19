import mongoose from "mongoose";

const TrackSchema = new mongoose.Schema({
  code: { type: String, unique: true },
  status: { 
    type: String,
    enum: ["kutilmoqda", "yo‘lda", "skladda"],
    default: "kutilmoqda"
  }
});

export default mongoose.model("Track", TrackSchema);