import express from "express";
import cors from "cors";

const app = express();

app.use(cors(
    {
        origin: process.env.CLIENT_URL,
    }
));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

export default app;