import cors from "cors";

export const careerCors = cors({
  origin: [
    "https://careers.orel.com",  // ✅ your real front-end domain
    "http://localhost:5173",     // dev localhost (optional)
  ],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false, // no cookies
});
