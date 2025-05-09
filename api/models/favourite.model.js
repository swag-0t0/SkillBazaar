import mongoose from "mongoose";
const FavouriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    gigId: { type: mongoose.Schema.Types.ObjectId, ref: "Gig", required: true },
  },
  { timestamps: true }
);
FavouriteSchema.index({ userId: 1, gigId: 1 }, { unique: true }); // Prevent duplicates
export default mongoose.model("Favourite", FavouriteSchema);