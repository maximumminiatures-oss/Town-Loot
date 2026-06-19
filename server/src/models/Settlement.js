import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema(
  {
    name: String,
    category: String,
    rarity: String,
    value: Number,
    source: String,
    level: Number,
    slots: Number,
    lot: Number
  },
  { _id: false }
);

const SettlementSchema = new mongoose.Schema(
  {
    name: String,
    population: Number,
    wealth: String,
    danger: String,
    magic: String,
    faction: String,
    event: String,
    level: Number,
    totalValue: Number,
    dangerScore: Number,
    coins: {
      copper: Number,
      silver: Number,
      gold: Number,
      platinum: Number
    },
    categories: [
      {
        name: String,
        value: Number
      }
    ],
    rarity: [
      {
        name: String,
        value: Number
      }
    ],
    items: [ItemSchema],
    rumors: [String]
  },
  { timestamps: true }
);

export const Settlement = mongoose.model("Settlement", SettlementSchema);
