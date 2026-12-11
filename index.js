const express = require("express");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const cors = require("cors");

const authRouter = require("./routes/authRouter");
const userRouter = require("./routes/userRouter");
const activityRouter = require("./routes/activityRouter");
const reservationRouter = require("./routes/reservationRouter");
const donationRouter = require("./routes/donationRouter");
const countdownRouter = require("./routes/countdownRouter");

const app = express();

const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 10,
    message: "Too many requests from this IP, please try again later."
});

app.use(express.json());

app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));

app.use(cookieParser());

app.use("/auth", limiter, authRouter);
app.use("/users", userRouter);
app.use("/activities", activityRouter);
app.use("/reservations", reservationRouter);
app.use("/donations", donationRouter);
app.use("/countdown", countdownRouter);

module.exports = { app };