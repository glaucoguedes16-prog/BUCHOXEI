import express from "express";
import cors from "cors";

const app = express();
const port = Number(process.env.PORT || 3001);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error("Origem não autorizada pelo CORS."));
    },
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    service: "bucho-xei-companion-api",
    status: "ok",
    defaultLocation: `${process.env.VITE_DEFAULT_CITY || "Catolé do Rocha"} - ${process.env.VITE_DEFAULT_STATE || "PB"} - ${process.env.VITE_DEFAULT_COUNTRY || "Brasil"}`,
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/default-establishment", (_req, res) => {
  res.json({
    slug: process.env.VITE_DEFAULT_ESTABLISHMENT_SLUG || "bucho-xei-catole",
    name: process.env.VITE_APP_NAME || "BUCHO XEI!",
    city: process.env.VITE_DEFAULT_CITY || "Catolé do Rocha",
    state: process.env.VITE_DEFAULT_STATE || "PB",
    country: process.env.VITE_DEFAULT_COUNTRY || "Brasil",
    currency: "BRL",
  });
});

app.listen(port, () => {
  console.log(`BUCHO XEI! Companion API ouvindo em http://localhost:${port}`);
});
