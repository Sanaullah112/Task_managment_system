import mongoose from "mongoose";

const dbConnection = async() =>{
    try {
        const connected = await mongoose.connect(process.env.DB_KEY);
        if(connected) return console.log("MongoDB Connected SuccessFully $$$" )
        return console.log("MongoDB Connected Failed")
    } catch (error) { console.log("mongoDB connection error :",error);}
} 
export default dbConnection;