import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/products.js";
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import promoRoutes from "./routes/promo.js";
import paymentMethodsRoutes from "./routes/paymentMethods.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("BoomBaby API đang chạy. Hãy dùng frontend tại http://localhost:5173/");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "BoomBaby API" });
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/promo", promoRoutes);
app.use("/api/payment-methods", paymentMethodsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`BoomBaby API running on port ${PORT}`);
});

