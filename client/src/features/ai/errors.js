// The text to show when an AI request fails. `fallback` says what could not be
// done, for errors that have no message fit for users.
export const getErrorMessage = (error, fallback) => {
  // Axios stopped waiting at the timeout set in ai.api.js.
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The AI took too long to respond. Please try again.";
  }

  if (!error.response) {
    return "Couldn't reach the server. Try again.";
  }

  const { status, data } = error.response;

  // AI errors (codes starting with AI_) have a message written for users. Any
  // other server fault would only say "Internal server error".
  if (status >= 500 && !String(data?.code ?? "").startsWith("AI_")) {
    return fallback;
  }

  return data?.errors?.[0]?.message || data?.message || fallback;
};
