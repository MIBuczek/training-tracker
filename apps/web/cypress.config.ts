const { nxE2EPreset } = require('@nx/cypress/plugins/cypress-preset');
const { defineConfig } = require('cypress');
module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    ...nxE2EPreset(__filename, {
      cypressDir: 'e2e',
      bundler: 'vite',
      webServerCommands: {
        default: 'nx run web:dev',
      },
    }),
    setupNodeEvents(on, config) {
      require('@cypress/code-coverage/task')(on, config);
      return config;
    },
  },
});
