#!/usr/bin/env node
/**
 * Optional pre-build route slimming for AWS Amplify (~220MB .next cap).
 *
 * This tenant is public-only: church/admin route trees are already absent.
 * The script is a no-op so Amplify.yml can keep calling it.
 */
console.log('[amplify-prepare] public-only tenant — no mosc/admin route trees to slim');
process.exit(0);
