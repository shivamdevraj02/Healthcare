// require("dotenv").config();
// require("./cron/reminderCron");

// const express = require("express");
// const cors = require("cors");
// const morgan = require("morgan");
// const cookieParser = require("cookie-parser");
// const http = require("http");
// const { Server } = require("socket.io");

// const connectDB = require("./config/db");
// connectDB();

// const app = express();
// const server = http.createServer(app);

// // =========================
// // Allowed Origins
// // =========================

// const allowedOrigins = [
//   "http://localhost:5173",
//   "https://healthcare-ashy-nu.vercel.app",
// ];

// // =========================
// // Socket.IO
// // =========================

// const io = new Server(server, {
//   cors: {
//     origin: allowedOrigins,
//     methods: ["GET", "POST", "PUT", "DELETE"],
//     credentials: true,
//   },
// });

// global.io = io;
// app.set("io", io);

// io.on("connection", (socket) => {
//   console.log("Socket Connected:", socket.id);

//   socket.on("joinUserRoom", (userId) => {
//     if (userId) socket.join(userId.toString());
//   });

//   socket.on("disconnect", () => {
//     console.log("Socket Disconnected:", socket.id);
//   });
// });

// // =========================
// // Middlewares
// // =========================

// app.use(
//   cors({
//     origin(origin, callback) {
//       if (!origin) return callback(null, true);

//       if (allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }

//       return callback(new Error("Not allowed by CORS"));
//     },
//     credentials: true,
//   })
// );

// app.use(express.json());
// app.use(cookieParser());
// app.use(morgan("dev"));

// app.use((req, res, next) => {
//   res.set("Cache-Control", "no-store, no-cache, must-revalidate");
//   res.set("Pragma", "no-cache");
//   res.set("Expires", "0");
//   next();
// });

// // =========================
// // Health Check
// // =========================

// app.get("/api/health", (req, res) => {
//   res.json({
//     status: "ok",
//     service: "SwasthSetu Backend",
//   });
// });

// // =========================
// // Routes
// // =========================

// app.use("/api/auth", require("./routes/authRoutes"));
// app.use("/api/patient", require("./routes/patientRoutes"));
// app.use("/api/doctor", require("./routes/doctorRoutes"));
// app.use("/api/admin", require("./routes/adminRoutes"));
// app.use("/api/appointments", require("./routes/appointmentRoutes"));
// app.use("/api/notifications", require("./routes/notificationRoutes"));
// app.use("/api/chatbot", require("./routes/chatbotRoutes"));

// // Razorpay
// app.use("/api/payments", require("./routes/paymentRoutes"));

// // =========================
// // 404
// // =========================

// app.use((req, res) => {
//   res.status(404).json({
//     message: "Route not found",
//   });
// });

// // =========================
// // Error Handler
// // =========================

// app.use((err, req, res, next) => {
//   console.error(err);

//   res.status(err.status || 500).json({
//     message: err.message || "Server Error",
//   });
// });

// // =========================
// // Start Server
// // =========================

// const PORT = process.env.PORT || 5000;

// server.listen(PORT, () => {
//   console.log(`🚀 SwasthSetu Backend Running on Port ${PORT}`);
// });


require("dotenv").config();
require("./cron/reminderCron");

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
connectDB();

const app = express();
const server = http.createServer(app);

// Render/Railway jaise proxy ke peeche secure cookies ke liye
app.set("trust proxy", 1);

// =========================
// Allowed Origins
// =========================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "https://healthcare-ashy-nu.vercel.app",
  process.env.FRONTEND_URL, // optional: .env mein deployed URL (bina trailing slash)
].filter(Boolean);

// Vercel preview deployments (healthcare-xxxx.vercel.app)
const vercelPreview = /^https:\/\/healthcare-[a-z0-9-]+\.vercel\.app$/;

const isAllowed = (origin) =>
  allowedOrigins.includes(origin) || vercelPreview.test(origin);

// Express + Socket.IO dono ke liye same origin checker
const originChecker = (origin, callback) => {
  // Postman, curl, server-to-server requests me origin nahi hota
  if (!origin) return callback(null, true);

  if (isAllowed(origin)) return callback(null, true);

  console.log("❌ CORS blocked origin:", origin);
  const err = new Error("Not allowed by CORS");
  err.status = 403;
  return callback(err);
};

// =========================
// Socket.IO
// =========================

const io = new Server(server, {
  cors: {
    origin: originChecker,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

global.io = io;
app.set("io", io);

io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("joinUserRoom", (userId) => {
    if (userId) socket.join(userId.toString());
  });

  socket.on("disconnect", () => {
    console.log("Socket Disconnected:", socket.id);
  });
});

// =========================
// Middlewares
// =========================

app.use(
  cors({
    origin: originChecker,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

// =========================
// Health Check
// =========================

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "SwasthSetu Backend",
  });
});

// =========================
// Routes
// =========================

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/patient", require("./routes/patientRoutes"));
app.use("/api/doctor", require("./routes/doctorRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/chatbot", require("./routes/chatbotRoutes"));

// Razorpay
app.use("/api/payments", require("./routes/paymentRoutes"));

// =========================
// 404
// =========================

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// =========================
// Error Handler
// =========================

app.use((err, req, res, next) => {
  // CORS error pe poora stack print mat karo, sirf short log
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }

  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || "Server Error",
  });
});

// =========================
// Start Server
// =========================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 SwasthSetu Backend Running on Port ${PORT}`);
});
