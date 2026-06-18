const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const config = {
  resolver: {
    blockList: [
      /android\/.*/,
      /ios\/.*/,
      /node_modules\/.*/,
    ],
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  maxWorkers: 2,  // Limit workers on Windows
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);