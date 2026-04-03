
import { app } from "./app";
import connectDB from "./config/db";

connectDB();
app.get("/api/products", (req, res) => {
    res.json([{ name: "Soap", price: 50 }]);
});


app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://0.0.0.0:3000");
});
