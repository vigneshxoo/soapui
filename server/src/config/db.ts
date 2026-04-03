import mongoose from "mongoose";

const connectDB = async () => {
    console.log("Connecting to MongoDB");
    const mongoUrl = process.env.MONGO_URI;
    if (!mongoUrl) {
        throw new Error("MONGO_URI is not defined");
    }
    try {
        await mongoose.connect(mongoUrl);
        console.log("MongoDB connected");
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

export default connectDB;