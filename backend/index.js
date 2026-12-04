// backend/index.js
import cors from "cors";
import express from "express";
import pkg from "express-openid-connect";
import { authMiddleware } from "./middleware/auth.js";

const { requiresAuth } = pkg;
const app = express();
app.use(authMiddleware);

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.get("/", (_req, res) => {
  return res.oidc.login({ returnTo: "http://localhost:5173/profile" });
});

app.get("/profile", requiresAuth(), (req, res) => {
  try {
    res.json(req.oidc.user);
  } catch (error) {
    console.log(error);
  }
});

// Protected route
// app.get("/secure-data", verifyToken, (req, res) => {
//   res.json({
//     message: "This is protected data",
//     user: req.user, // Decoded token info
//   });
// });

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
