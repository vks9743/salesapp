import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    unit_price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer_name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      index: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      default: [],
    },
    total_price: {
      type: Number,
      required: true,
      min: 0,
    },
    payment_type: {
      type: String,
      enum: ["cod", "bank_payment", "card_payment"],
      default: "bank_payment",
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "payment_sent", "payment_verified", "ready_to_ship", "shipped"],
      default: "pending",
      index: true,
    },
    payment_slip_url: {
      type: String,
      default: "",
    },
    payment_reviewer_note: {
      type: String,
      default: "",
    },
    source: {
      type: String,
      enum: ["whatsapp", "dashboard"],
      default: "whatsapp",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
