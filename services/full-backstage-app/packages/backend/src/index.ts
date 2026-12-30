/*
 * Hi!
 *
 * Note that this is an EXAMPLE Backstage backend. Please check the README.
 *
 * Happy hacking!
 */

import { createBackend } from '@backstage/backend-defaults';

const backend = createBackend();

// The auth, catalog, notifications, permission, scaffolder, search, signals and
// user-settings backends run in the other apps, see `discovery` in
// app-config.production.yaml.

backend.add(import('@backstage/plugin-app-backend'));
backend.add(import('@backstage/plugin-proxy-backend'));

// techdocs plugin
backend.add(import('@backstage/plugin-techdocs-backend'));

// kubernetes plugin
backend.add(import('@backstage/plugin-kubernetes-backend'));

// mcp actions plugin
backend.add(import('@backstage/plugin-mcp-actions-backend'));

backend.start();
