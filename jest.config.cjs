module.exports = {
  testEnvironment: 'jest-fixed-jsdom',
  extensionsToTreatAsEsm: ['.jsx'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/test/styleMock.js',
  },
  testMatch: ['**/src/**/*.test.jsx'],
  clearMocks: true,
}