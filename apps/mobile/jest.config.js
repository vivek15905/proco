module.exports = {
  testMatch: ['**/__tests__/**/*.test.{js,jsx,ts,tsx}'],
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { configFile: './babel.config.js' }],
  },
};
