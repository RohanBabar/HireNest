import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import http from "http";
import { initSocket } from "./utils/socket.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import messageRoute from "./routes/message.route.js";
import interviewRoute from "./routes/interview.route.js";
import offerRoute from "./routes/offer.route.js";
import analyticsRoute from "./routes/analytics.route.js";
import applicationRoute from "./routes/application.route.js";
import notificationRoute from "./routes/notification.route.js";


dotenv.config({});

const app = express();
const server = http.createServer(app);

// middleware
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
const corsOptions = {
    origin:'http://localhost:5173',
    credentials:true
}

app.use(cors(corsOptions));

const PORT = process.env.PORT || 3000;


// api's
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/message", messageRoute);
app.use("/api/v1/interview", interviewRoute);
app.use("/api/v1/offer", offerRoute);
app.use("/api/v1/analytics", analyticsRoute);
app.use("/api/v1/notification", notificationRoute);



// init socket server
initSocket(server, corsOptions.origin);

server.listen(PORT,()=>{
    connectDB();
    console.log(`Server running at port ${PORT}`);
})