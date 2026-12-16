// Babel của app (do gluestack-ui init sinh, đã chỉnh): module-resolver cho alias `@/...` = `src/...` (khớp tsconfig
// paths), plugin worklets cho Reanimated.
// KHÔNG thêm 'nativewind/babel': NativeWind v5 xử lý className qua Metro (metro.config.js); preset đó viết lại cả
// import react-native trong node_modules, làm expo-router lỗi "Cannot read property 'get' of undefined" khi mở app.
module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],

    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],

          alias: {
            '@': './src',
            'tailwind.config': './tailwind.config.js',
          },
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};
