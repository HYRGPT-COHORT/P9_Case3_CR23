/**
 * Extract user ID from various user object shapes
 * @param {Object} user - User object with varying structures
 * @returns {string|number|null} User ID or null
 */
export const getUserId = (user) => {
  if (!user) return null;
  return user?.id ?? user?.userId ?? user?.ownerId ?? null;
};

/**
 * Extract user name from various user object shapes
 * @param {Object} user - User object with varying structures
 * @returns {string} User name or fallback
 */
export const getUserName = (user) => {
  if (!user) return "-";
  return user?.name ?? user?.fullName ?? user?.username ?? "-";
};

/**
 * Extract user email from user object
 * @param {Object} user - User object
 * @returns {string} User email or fallback
 */
export const getUserEmail = (user) => {
  if (!user) return "-";
  return user?.email ?? "-";
};

/**
 * Extract user profile image URL
 * @param {Object} user - User object
 * @returns {string} Image URL or empty string
 */
export const getUserImageUrl = (user) => {
  if (!user) return "";
  return user?.imageUrl ?? user?.profile ?? user?.profile_url ?? "";
};

/**
 * Normalize user role to standard format
 * @param {string} rawRole - Raw role string from backend
 * @returns {string} Normalized role
 */
export const normalizeRole = (rawRole) => {
  const key = String(rawRole ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");

  if (key.includes("ASSIGNEE")) return "ASSIGNEE";
  if (key.includes("OWNER")) return "PROJECT_OWNER";

  return key;
};

/**
 * Create a sidebar-friendly user object
 * @param {Object} user - Raw user object
 * @returns {Object} Sidebar user object
 */
export const getSidebarUser = (user) => ({
  name: getUserName(user),
  email: getUserEmail(user),
  imageUrl: getUserImageUrl(user),
  profile: user?.profile ?? user?.profile_url ?? "",
});
