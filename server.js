import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import Stripe from "stripe";

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URL);

const stripe = new Stripe(process.env.STRIPE_KEY);

// TESTE
app.get("/", (req, res) => {
  res.send("Backend OK 🔥");
});

app.post("/checkout", async (req, res) => {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: req.body.cart.map(item => ({
      price_data: {
        currency: "eur",
        product_data: { name: item.name },
        unit_amount: item.price * 100,
      },
      quantity: item.qty,
    })),
    mode: "payment",
    success_url: process.env.FRONTEND_URL + "/success",
    cancel_url: process.env.FRONTEND_URL + "/cancel",
  });

  res.json({ url: session.url });
});

app.listen(5000, () => console.log("SERVER RUNNING"));
