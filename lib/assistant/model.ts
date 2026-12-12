import { groq } from "@ai-sdk/groq";
import { APICallError, wrapLanguageModel, type LanguageModelMiddleware } from "ai";

// The assistant runs on Groq's free tier (GROQ_API_KEY in Vercel). Free limits are per model, so models are
// tried in order: when one is rate-limited or unavailable, the request goes to the next one.
// To change models, edit this list (see console.groq.com/settings/limits for the models and limits on the account).
export const GROQ_MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"] as const;

const shouldTryNext = (error: unknown) =>
  APICallError.isInstance(error) &&
  (error.statusCode === 429 || error.statusCode === 413 || (error.statusCode ?? 0) >= 500);

function withFallbacks(fallbackIds: readonly string[]): LanguageModelMiddleware {
  return {
    specificationVersion: "v4",
    wrapStream: async ({ doStream, params }) => {
      try {
        return await doStream();
      } catch (error) {
        if (!shouldTryNext(error)) throw error;
        let lastError = error;
        for (const id of fallbackIds) {
          try {
            console.warn(`[assistant] Falling back to ${id}`);
            return await groq(id).doStream(params);
          } catch (fallbackError) {
            lastError = fallbackError;
            if (!shouldTryNext(fallbackError)) break;
          }
        }
        throw lastError;
      }
    },
  };
}

export const assistantModel = () => {
  const [primary, ...fallbacks] = GROQ_MODELS;
  return wrapLanguageModel({ model: groq(primary), middleware: withFallbacks(fallbacks) });
};

export const assistantConfigured = () => Boolean(process.env.GROQ_API_KEY);
