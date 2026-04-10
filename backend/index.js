import express from 'express';
import 'dotenv/config';
import path from 'path'
// DB Route
import dbConnection from './utils/db_connection.js';
// User Route
import userRoute from './routes/user_route.js';
import userRouter from './routes/user_data_route.js';
import taskRoute from './routes/task_route.js';
import reportRoute from './routes/report_route.js';
// Error Handle 
import errorHandler from './middlewares/error_middleware.js';
// Cors and cookieParser 
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express()
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/uploads",express.static(path.join(process.cwd(),"uploads")))

// Routes calling
app.use('/api/user',userRoute);
app.use('/api/user-data',userRouter);
app.use('/api/tasks',taskRoute);
app.use('/api/reports',reportRoute);

dbConnection()

app.use(errorHandler);

const port = process.env.PORT
app.listen(port, () => {
  console.log(`Server is Running on port : ${port}`)
})