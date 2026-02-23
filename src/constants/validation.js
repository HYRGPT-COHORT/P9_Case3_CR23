export const VALIDATION_PATTERNS = {
  PROJECT_NAME: /^[A-Za-z0-9\s\-/|.]+$/,
  SUMMARY: /^[A-Za-z0-9\s\-/|,.]+$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

export const VALIDATION_MESSAGES = {
  REQUIRED: {
    PROJECT_NAME: "Project Name is required",
    PROJECT_OWNER: "Project Owner is required",
    START_DATE: "Project Start Date is required",
    END_DATE: "Project End Date is required",
    SUMMARY: "Summary is required",
    TYPE: "Type is required",
    PROJECT: "Project is required",
    PRIORITY: "Priority is required",
    ASSIGNEE: "Assignee is required",
    STATUS: "Status is required",
  },
  FORMAT: {
    PROJECT_NAME: "Only letters, numbers, space and - / | . allowed",
    SUMMARY: "Only -, /, |, , . allowed",
    EMAIL: "Invalid email format",
  },
  LENGTH: {
    PROJECT_NAME_MAX: "Project Name must be at most 150 characters",
    SUMMARY_MAX: "Summary must not exceed 150 characters",
    DESCRIPTION_MAX: "Description must not exceed 500 characters",
    TAGS_MAX: "Tags must not exceed 100 characters",
  },
  DATE: {
    NOT_PAST: "Date cannot be in the past",
    END_BEFORE_START: "End Date cannot be before Start Date",
  },
  NUMBER: {
    MUST_BE_NUMBER: "Must be a number",
    MUST_BE_INTEGER: "Must be an integer",
    MUST_BE_POSITIVE: "Must be positive",
    MUST_BE_PRIME: "Story Point must be a prime number",
  },
};

export const FIELD_LIMITS = {
  PROJECT_NAME: 150,
  SUMMARY: 150,
  DESCRIPTION: 500,
  TAGS: 100,
};
