import express from "express";
import { createServer } from "node:http";
import dotenv from "dotenv";
import { Server } from "socket.io";

import mongoose from "mongoose";
import { connectToSocket } from "./controllers/socketManager.js";
import cors from "cors";
import userRoutes from "./routes/users.routes.js";

dotenv.config();

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port", process.env.PORT || 8000);
app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit:"40kb", extended: true }));

app.use("/api/v1/users", userRoutes);

app.get("/", (req, res) => {
  return res.send("Hello World!");
});

const start = async () => {
  const connectionDB = await mongoose.connect(
    process.env.MONGODB_URI
  );
  
  console.log(`MONGO Connected DB Host: ${connectionDB.connection.host}`);
  
  server.listen(app.get("port"), () => {
    console.log(`Server is running on http://localhost:${app.get("port")}`);
  });
};

start();
