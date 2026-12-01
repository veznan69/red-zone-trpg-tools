import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.veznan.redzone',
  appName: '红区终端',
  webDir: 'dist',
  loggingBehavior: 'debug',
  android: {
    allowMixedContent: true,
    captureInput: true,
  },
}

export default config
