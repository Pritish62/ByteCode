import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import openai, { OPENAI_MODEL } from "../config/openai.js";
import {
    buildProblemGenerationUserPrompt,
    problemGenerationSystemPrompt,
} from "../utils/prompts/problem-generation.prompt.js";
import { generatedProblemSchema } from "../validators/ai-output.validator.js";
import { reviewProblemSchema } from "../validators/ai.validator.js";

// Without these, the SDK waits up to 10 minutes per attempt.
const REQUEST_OPTIONS = { timeout: 60_000, maxRetries: 1 };

// OpenAI's code for a prompt its safety filter flags. It can arrive as a 400 or
// inside a failed response.
const FLAGGED_PROMPT = "invalid_prompt";

const outputFormat = zodTextFormat(generatedProblemSchema, "generated_problem");

// Every message here is written to be shown to users, so `expose` is set.
const createServiceError = (message, statusCode, code, cause) => {
    const error = new Error(message, { cause });
    error.statusCode = statusCode;
    error.code = code;
    error.expose = true;
    return error;
};

const refused = () =>
    createServiceError(
        "The AI declined to create this problem. Try rewording your idea.",
        422,
        "AI_REFUSED",
    );

const invalidOutput = (cause) =>
    createServiceError(
        "The AI returned an invalid problem. Please try again.",
        502,
        "AI_INVALID_OUTPUT",
        cause,
    );

const notAvailable = (statusCode, code, cause) =>
    createServiceError(
        "AI generation is not available right now.",
        statusCode,
        code,
        cause,
    );

// Turns a failed request into a service error. The original is kept as `cause`
// for the server log.
const toServiceError = (error) => {
    // A timeout is a kind of connection error, so it is checked first.
    if (error instanceof OpenAI.APIConnectionTimeoutError) {
        return createServiceError(
            "The AI service took too long to respond. Please try again.",
            504,
            "AI_TIMEOUT",
            error,
        );
    }

    if (
        error instanceof OpenAI.APIConnectionError ||
        error instanceof OpenAI.InternalServerError
    ) {
        return createServiceError(
            "The AI service is unavailable. Please try again later.",
            503,
            "AI_UNAVAILABLE",
            error,
        );
    }

    if (error instanceof OpenAI.RateLimitError) {
        // An account out of credit also gets 429, and waiting will not fix it.
        return error.code === "insufficient_quota"
            ? notAvailable(503, "AI_QUOTA_EXCEEDED", error)
            : createServiceError(
                  "The AI service is busy. Please try again shortly.",
                  429,
                  "AI_RATE_LIMITED",
                  error,
              );
    }

    if (error instanceof OpenAI.APIError) {
        if (error.code === FLAGGED_PROMPT) return refused();

        // An invalid API key, an unknown model or an unsupported parameter.
        return notAvailable(500, "AI_CONFIGURATION_ERROR", error);
    }

    // responses.parse() throws these when the text does not fit the schema.
    if (error instanceof SyntaxError || error?.name === "ZodError") {
        return invalidOutput(error);
    }

    return error;
};

const hasRefusal = (response) =>
    response.output.some(
        (item) =>
            item.type === "message" &&
            item.content.some((part) => part.type === "refusal"),
    );

const assertUsable = (response) => {
    if (response.status === "incomplete") {
        const reason = response.incomplete_details?.reason;

        if (reason === "content_filter") throw refused();

        throw createServiceError(
            "The AI response was cut off. Please try again.",
            502,
            "AI_INCOMPLETE",
            reason,
        );
    }

    if (response.status && response.status !== "completed") {
        if (response.error?.code === FLAGGED_PROMPT) throw refused();

        throw createServiceError(
            "The AI could not generate the problem. Please try again.",
            502,
            "AI_FAILED",
            response.error,
        );
    }

    if (hasRefusal(response)) throw refused();

    if (!response.output_parsed) {
        throw createServiceError(
            "The AI returned no problem. Please try again.",
            502,
            "AI_EMPTY_RESPONSE",
        );
    }
};

// Creates a problem draft from input that passed generateProblemSchema. The
// draft is only returned: nothing is saved, and it has no slug or owner.
export const generateProblem = async (input) => {
    let response;

    try {
        response = await openai.responses.parse(
            {
                model: OPENAI_MODEL,
                instructions: problemGenerationSystemPrompt,
                input: buildProblemGenerationUserPrompt(input),
                text: { format: outputFormat },
                store: false, // OpenAI does not keep the response
            },
            REQUEST_OPTIONS,
        );
    } catch (error) {
        throw toServiceError(error);
    }

    assertUsable(response);

    // The output schema fixes the shape. This also applies the Problem rules,
    // such as no blank values.
    const draft = reviewProblemSchema.safeParse(response.output_parsed);

    if (!draft.success) throw invalidOutput(draft.error);

    return draft.data;
};
