// const http=require("http") 

// const PORT=3000

// const server=http.createServer((req,res)=>{
 
//  console.log("Request Received")
//  console.log(req)
//  console.log(res)
//     res.write("Hello World");
    

//     res.end();
// })

// // start the Server


// server.listen(PORT,()=>{
//     // call trigger if server runs Sucessfully

// console.log(`Severe is Listening on ${PORT}`)
// })








// import "dotenv/config";

// import express from "express";
// import cookieParser from "cookie-parser";

// import connectDB from "./config/db.js";

// import userRoutes from "./routes/userRoutes.js";
// import postRoutes from "./routes/postRoutes.js";
// import commentRoutes from "./routes/commentRoutes.js";

// const app = express();

// const PORT = process.env.PORT || 3000;

// // Middleware
// app.use(express.json({ limit: "10kb" }));
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// // Health check
// app.get("/ping", (req, res) => {
//     return res.status(200).json({
//         success: true,
//         message: "Server is running"
//     });
// });

// // API routes
// app.use("/api/users", userRoutes);
// app.use("/api/posts", postRoutes);
// app.use("/api/comments", commentRoutes);

// // Handle unknown routes
// app.use((req, res) => {
//     return res.status(404).json({
//         success: false,
//         message: "Route not found"
//     });
// });

// // Start server
// const startServer = async () => {
//     try {
//         await connectDB();

//         app.listen(PORT, () => {
//             console.log(`Server is running on port ${PORT}`);
//         });
//     } catch (error) {
//         console.error("Failed to start server:", error.message);
//         process.exit(1);
//     }
// };

// startServer();




















import "dotenv/config";
import ip from "ip"
import app from "./app.js";
import connectDB from "./config/db.js";
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();
       
         const ipp=ip.address()
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`+ipp);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();
