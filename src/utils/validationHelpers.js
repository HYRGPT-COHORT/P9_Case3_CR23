/**
 * Check if a number is prime
 * @param {number} n - Number to check
 * @returns {boolean} True if prime, false otherwise
 */
export const isPrime = (n) => {
  if (!Number.isInteger(n) || n <= 1) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
};

/**
 * Convert Yup validation error to error map object
 * @param {Error} err - Yup validation error
 * @returns {Object} Error map with field names as keys
 */
export const yupToErrorMap = (err) => {
  const map = {};
  if (!err?.inner?.length) {
    if (err?.path) map[err.path] = err.message;
    return map;
  }
  err.inner.forEach((e) => {
    if (e?.path && !map[e.path]) map[e.path] = e.message;
  });
  return map;
};
