// Expo runs (npm run phone / npm run web) set READLIST_EXPO=1 and use Expo's preset.
const isExpo = process.env.READLIST_EXPO === '1';

module.exports = {
  presets: [isExpo ? 'babel-preset-expo' : 'module:@react-native/babel-preset'],
  // zod v4 ships `export * as ns from` syntax, which neither preset compiles.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
