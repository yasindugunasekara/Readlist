/**
 * Runs the app through Expo (live preview), separate from the React Native
 * CLI build. READLIST_EXPO=1 makes babel.config.js and metro.config.js use
 * Expo's presets.
 *
 *   npm run phone          Expo Go on a phone on the same Wi-Fi (scan the QR)
 *   npm run phone:tunnel   same, when the Wi-Fi blocks device-to-device traffic
 *   npm run web            browser preview
 */
const { spawn } = require('child_process');

const args = ['expo', 'start', ...process.argv.slice(2)].join(' ');
const child = spawn(`npx ${args}`, {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, READLIST_EXPO: '1' },
});
child.on('exit', code => process.exit(code ?? 0));
