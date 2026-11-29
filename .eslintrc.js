module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Render props such as tabBarIcon are the documented React Navigation API.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
};
