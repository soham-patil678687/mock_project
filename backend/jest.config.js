export default {
  testEnvironment: "node",
  clearMocks: true,
  verbose: true,
  setupFilesAfterEnv: ["<rootDir>/test/setup.js"],
  testMatch: ["**/?(*.)+(test|spec).js"],
  collectCoverageFrom: [
    "controllers/**/*.js",
    "services/**/*.js",
    "routes/**/*.js",
    "middlewares/**/*.js",
    "models/**/*.js",
    "app.js",
    "!**/*.test.js",
  ],
};
