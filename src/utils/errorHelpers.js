/**
 * Extract user-friendly error message from API error
 * @param {Error} error - Axios error object
 * @param {string} defaultMessage - Default message if no specific error found
 * @returns {string} User-friendly error message
 */
export const getErrorMessage = (error, defaultMessage = "An error occurred") => {
  if (!error) return defaultMessage;

  if (error?.code === 'ERR_NETWORK' || error?.message?.includes('Network Error')) {
    return "Cannot connect to server. Please ensure the backend is running.";
  }

  if (error?.response?.status === 404) {
    return "Resource not found. Please ensure the backend server is running correctly.";
  }

  if (error?.response?.status === 401) {
    return "Unauthorized. Please login again.";
  }

  if (error?.response?.status === 403) {
    return "Access denied. You don't have permission to perform this action.";
  }

  if (error?.response?.status === 500) {
    return "Server error. Please try again later.";
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.response?.data?.error) {
    return error.response.data.error;
  }

  if (error?.message) {
    return error.message;
  }

  return defaultMessage;
};

/**
 * Log error to console with context (development only)
 * @param {string} context - Context where error occurred
 * @param {Error} error - Error object
 */
export const logError = (context, error) => {
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error);
    if (error?.response) {
      console.error('Response:', error.response.status, error.response.data);
    }
  }
};
