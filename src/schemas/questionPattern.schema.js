/**
 * Question Pattern Schema for LeetCode Tracker App
 * Defines valid question patterns and their metadata for validation
 */

// Valid question patterns based on common LeetCode categorization
const VALID_PATTERNS = [
  "Arrays & Hashing",
  "Two Pointers",
  "Sliding Window",
  "Stack",
  "Binary Search",
  "Linked List",
  "Trees",
  "Heap / Priority Queue",
  "Backtracking",
  "Tries",
  "Graphs",
  "Advanced Graphs",
  "1-D Dynamic Programming",
  "2-D Dynamic Programming",
  "Greedy",
  "Intervals",
  "Math & Geometry",
  "Bit Manipulation",
];

// Create type-safe pattern keys
const PATTERN_KEYS = VALID_PATTERNS.map((pattern) =>
  pattern
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[\/&]/g, "")
    .replace("--", "-")
);

/**
 * @typedef {'arrays-hashing'|'two-pointers'|'sliding-window'|'stack'|'binary-search'|'linked-list'|'trees'|'heap-priority-queue'|'backtracking'|'tries'|'graphs'|'advanced-graphs'|'1-d-dynamic-programming'|'2-d-dynamic-programming'|'greedy'|'intervals'|'math-geometry'|'bit-manipulation'} PatternKey
 */

/**
 * @typedef {'easy'|'medium'|'hard'} DifficultyLevel
 */

// Convert to object for easier validation with proper typing
const QUESTION_PATTERNS = {};
VALID_PATTERNS.forEach((pattern, index) => {
  const key = PATTERN_KEYS[index];
  QUESTION_PATTERNS[key] = {
    name: pattern,
    key: key,
  };
});

// Type-safe pattern validation object
const PATTERN_TYPE_MAP = Object.freeze({
  "arrays-hashing": "Arrays & Hashing",
  "two-pointers": "Two Pointers",
  "sliding-window": "Sliding Window",
  stack: "Stack",
  "binary-search": "Binary Search",
  "linked-list": "Linked List",
  trees: "Trees",
  "heap-priority-queue": "Heap / Priority Queue",
  backtracking: "Backtracking",
  tries: "Tries",
  graphs: "Graphs",
  "advanced-graphs": "Advanced Graphs",
  "1-d-dynamic-programming": "1-D Dynamic Programming",
  "2-d-dynamic-programming": "2-D Dynamic Programming",
  greedy: "Greedy",
  intervals: "Intervals",
  "math-geometry": "Math & Geometry",
  "bit-manipulation": "Bit Manipulation",
});

const DIFFICULTY_TYPE_MAP = Object.freeze({
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
});

const VALID_DIFFICULTIES = Object.keys(DIFFICULTY_TYPE_MAP);

/**
 * Type-safe pattern validation
 * @param {string} pattern - The question pattern to validate
 * @returns {pattern is PatternKey} - Whether the pattern is a valid PatternKey type
 */
function isValidQuestionPattern(pattern) {
  return (
    pattern &&
    typeof pattern === "string" &&
    Object.prototype.hasOwnProperty.call(
      PATTERN_TYPE_MAP,
      pattern.toLowerCase()
    )
  );
}

/**
 * Type-safe difficulty validation
 * @param {string} difficulty - The difficulty level to validate
 * @returns {difficulty is DifficultyLevel} - Whether the difficulty is a valid DifficultyLevel type
 */
function isValidDifficulty(difficulty) {
  return (
    difficulty &&
    typeof difficulty === "string" &&
    Object.prototype.hasOwnProperty.call(
      DIFFICULTY_TYPE_MAP,
      difficulty.toLowerCase()
    )
  );
}

/**
 * Get pattern information with type safety
 * @param {PatternKey} pattern - The question pattern key
 * @returns {Object|null} - Pattern metadata or null if invalid
 */
function getPatternInfo(pattern) {
  if (!isValidQuestionPattern(pattern)) {
    return null;
  }
  const normalizedPattern = pattern.toLowerCase();
  return {
    key: normalizedPattern,
    name: PATTERN_TYPE_MAP[normalizedPattern],
  };
}

/**
 * Get difficulty information with type safety
 * @param {DifficultyLevel} difficulty - The difficulty level
 * @returns {Object|null} - Difficulty metadata or null if invalid
 */
function getDifficultyInfo(difficulty) {
  if (!isValidDifficulty(difficulty)) {
    return null;
  }
  const normalizedDifficulty = difficulty.toLowerCase();
  return {
    key: normalizedDifficulty,
    name: DIFFICULTY_TYPE_MAP[normalizedDifficulty],
  };
}

/**
 * Get all valid pattern keys as type-safe array
 * @returns {PatternKey[]} - Array of all valid pattern keys
 */
function getAllPatterns() {
  return Object.keys(PATTERN_TYPE_MAP);
}

/**
 * Get all pattern objects with type safety (removed displayName)
 * @returns {Array<{key: PatternKey, name: string}>} - Array of pattern objects
 */
function getAllPatternObjects() {
  return Object.keys(PATTERN_TYPE_MAP).map((key) => ({
    key: key,
    name: PATTERN_TYPE_MAP[key],
  }));
}

/**
 * Get all valid difficulties
 * @returns {DifficultyLevel[]} - Array of all valid difficulty levels
 */
function getAllDifficulties() {
  return Object.keys(DIFFICULTY_TYPE_MAP);
}

/**
 * Validate and normalize a pattern input
 * @param {string} pattern - Input pattern (could be display name or key)
 * @returns {PatternKey|null} - Normalized pattern key or null if invalid
 */
function normalizePattern(pattern) {
  if (!pattern || typeof pattern !== "string") {
    return null;
  }

  const lowerPattern = pattern.toLowerCase();

  // Check if it's already a valid key
  if (PATTERN_TYPE_MAP[lowerPattern]) {
    return lowerPattern;
  }

  // Check if it's a display name that needs conversion
  const foundKey = Object.keys(PATTERN_TYPE_MAP).find(
    (key) => PATTERN_TYPE_MAP[key].toLowerCase() === pattern.toLowerCase()
  );

  return foundKey || null;
}

/**
 * Type assertion function for patterns
 * @param {string} pattern - Pattern to assert
 * @returns {PatternKey} - Typed pattern key
 * @throws {Error} - If pattern is invalid
 */
function assertValidPattern(pattern) {
  const normalizedPattern = normalizePattern(pattern);
  if (!normalizedPattern) {
    throw new Error(
      `Invalid pattern: ${pattern}. Valid patterns are: ${getAllPatterns().join(
        ", "
      )}`
    );
  }
  return normalizedPattern;
}

/**
 * Type assertion function for difficulties
 * @param {string} difficulty - Difficulty to assert
 * @returns {DifficultyLevel} - Typed difficulty level
 * @throws {Error} - If difficulty is invalid
 */
function assertValidDifficulty(difficulty) {
  if (!isValidDifficulty(difficulty)) {
    throw new Error(
      `Invalid difficulty: ${difficulty}. Valid difficulties are: ${getAllDifficulties().join(
        ", "
      )}`
    );
  }
  return difficulty.toLowerCase();
}

module.exports = {
  // Type maps
  PATTERN_TYPE_MAP,
  DIFFICULTY_TYPE_MAP,
  QUESTION_PATTERNS,
  VALID_DIFFICULTIES,

  // Validation functions
  isValidQuestionPattern,
  isValidDifficulty,

  // Info functions
  getPatternInfo,
  getDifficultyInfo,

  // Utility functions
  getAllPatterns,
  getAllPatternObjects,
  getAllDifficulties,
  normalizePattern,

  // Type assertion functions
  assertValidPattern,
  assertValidDifficulty,
};
