export const getErrorMessage = (error, fallback) => {
  if (!error.response) {
    return "Couldn't reach the server. Try again.";
  }

  return (
    error.response.data?.errors?.[0]?.message ||
    error.response.data?.message ||
    fallback
  );
};
