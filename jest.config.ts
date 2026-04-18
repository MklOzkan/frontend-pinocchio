import nextJest from 'next/jest';

const createJestConfig = nextJest({
    dir: './'
});

const customJestConfig = {
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testEnvironment: 'jest-environment-jsdom',
    transformIgnorePatterns: ['/node_modules/(?!next-intl)'],
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest'
    }
};

export default createJestConfig(customJestConfig);
