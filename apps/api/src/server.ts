import express from "express";
import cors from "cors";
import path from "path";
import { env } from "./config/env";
import apiRoutes from "./routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

app.use("/api/v1", apiRoutes);

app.listen(env.port, () => {
  console.log(`🚀 API running on port ${env.port}`);
});