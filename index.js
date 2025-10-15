// server.js
import express from "express";
import connectDB from "./config/db/db.js";
import "dotenv/config";
import configureExpress from "./config/express/expressConfig.js";
import indexRouter from "./routers/index.router.js";
import connectCloudinary from "./config/cloudinary/cloudinary.js";

const app =express()
configureExpress(app);

const PORT = 4000;

connectDB()
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("Error connecting DB:", err));

connectCloudinary()

app.use('/api',indexRouter)
app.get("/", (req, res) => {
  res.send("API is working");
});

app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});
