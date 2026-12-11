/* global afterEach */
const { configure } = require('@testing-library/react-native');
const { cleanupTestStores } = require('../src/test-utils');

// The first render loads fonts/icons and can be slow on CI machines.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanupTestStores();
});
