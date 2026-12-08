import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.alierenuysal.tsqlakademi',
  appName: 'T-SQL Akademi',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
