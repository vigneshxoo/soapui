import express from "express";
import { Request, Response, Application } from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import cors from "cors"
import router from "./Routes/route";
import { errorHandler } from "./middleware/errorMiddleware";
dotenv.config();


export const app: Application = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/api", router);

app.use(errorHandler);

app.get("/hello", (req: Request, res: Response) => {
    res.send("Hello World!");
});

