// Expo's default Metro config + Sentry (adds debug IDs so crash reports map back to source).
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

module.exports = getSentryExpoConfig(__dirname);
