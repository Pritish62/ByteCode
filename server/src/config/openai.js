import "dotenv/config";
import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set");
}

if (!process.env.OPENAI_MODEL) {
    throw new Error("OPENAI_MODEL is not set");
}

export const OPENAI_MODEL = process.env.OPENAI_MODEL;

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export default openai;
