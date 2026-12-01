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
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/**/*.test.{js,jsx}',
    '!src/test/**',
  ],
  coverageReporters: ['text'],
  coverageThreshold: {
    global: {
      statements: 60,
      functions: 60,
      lines: 60,
    },
  },
  clearMocks: true,
}