module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@': './src',
          '@components': './src/components',
          '@screens': './src/screens',
          '@constants': './src/constants',
          '@hooks': './src/hooks',
          '@store': './src/store',
          '@theme': './src/theme',
          '@types': './src/types',
          '@services': './src/services',
          '@utils': './src/utils',
          '@lib': './src/lib',
        },
      },
    ],
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
      },
    ],
    '@babel/plugin-transform-export-namespace-from',
    '@babel/plugin-transform-class-static-block',
    'react-native-reanimated/plugin',
  ],
};
