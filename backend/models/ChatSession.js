import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "system"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    intent: {
      type: String,
      default: "general",
    },
  },
  { _id: false, timestamps: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer_name: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    last_detected_product: {
      type: String,
      default: "",
    },
    current_intent: {
      type: String,
      default: "general",
    },
    orderConfirmed: {
      type: Boolean,
      default: false,
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
    collected_fields: {
      name: { type: Boolean, default: false },
      address: { type: Boolean, default: false },
      phone: { type: Boolean, default: true },
      product: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model("ChatSession", chatSessionSchema);
