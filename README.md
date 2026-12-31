# [Backstage](https://backstage.io/) microservices experiment 🧪

## Run all apps with Podman

[`compose.yaml`](./compose.yaml) starts all apps at the same time, together with
a shared PostgreSQL server and [Adminer](https://www.adminer.org/) to inspect it.

The images contain a prebuilt backend bundle (which includes the frontend), so
build the apps on the host first. This requires Node.js 24, the same version as
in the images:

```sh
for app in full-backstage-app auth catalog scaffolder search notifications user-settings permission techdocs kubernetes proxy mcp-actions; do
  (cd "services/$app" && yarn install --immutable && yarn tsc && yarn build:backend) || break
done
```

Then start everything. This also builds the images if they don't exist yet:

```sh
podman compose up -d
```

After changing an app, run its `yarn build:backend` and then
`podman compose up -d --build` to rebuild the images.

| Service            | URL                     | Database prefix         |
| ------------------ | ----------------------- | ----------------------- |
| full-backstage-app | <http://localhost:7007> | `full_plugin_`          |
| catalog            | <http://localhost:7008> | `catalog_plugin_`       |
| scaffolder         | <http://localhost:7009> | `scaffolder_plugin_`    |
| search             | <http://localhost:7010> | `search_plugin_`        |
| notifications      | <http://localhost:7011> | `notifications_plugin_` |
| auth               | <http://localhost:7012> | `auth_plugin_`          |
| user-settings      | <http://localhost:7013> | `user_settings_plugin_` |
| permission         | <http://localhost:7014> | `permission_plugin_`    |
| techdocs           | <http://localhost:7015> | `techdocs_plugin_`      |
| kubernetes         | <http://localhost:7016> | `kubernetes_plugin_`    |
| proxy              | <http://localhost:7017> | `proxy_plugin_`         |
| mcp-actions        | <http://localhost:7018> | `mcp_actions_plugin_`   |
| Adminer            | <http://localhost:8080> |                         |
| PostgreSQL         | `localhost:5432`        |                         |

Sign in to Adminer with the system `PostgreSQL`, the server `postgres`, the user
`backstage` and the password `backstage-secret`. Leave the database empty to see
all of them; every plugin that stores data has its own per app, for example
`catalog_plugin_catalog`.

### How the apps find each other

`discovery.endpoints` in the `app-config.production.yaml` of every app points to
the app that runs the shared plugin:

| Plugin                     | App           |
| -------------------------- | ------------- |
| `auth`                     | auth          |
| `catalog`                  | catalog       |
| `scaffolder`               | scaffolder    |
| `notifications`, `signals` | notifications |
| `search`                   | search        |
| `user-settings`            | user-settings |
| `permission`               | permission    |
| `techdocs`                 | techdocs      |
| `kubernetes`               | kubernetes    |
| `proxy`                    | proxy         |
| `mcp-actions`              | mcp-actions   |

Only the `app` backend, which serves the frontend, runs in every app. Every backend above
runs only once, so the apps only work together, not on their own with `yarn start`.
`full-backstage-app` has the frontend plugins of all apps, but none of the backends
above.

The permission policy for all apps is set in `services/permission/packages/backend`.
By default, it allows everything.

The image of the techdocs app contains `mkdocs` to generate the documentation.

Clusters for all apps are configured in `services/kubernetes/app-config.yaml`.

Proxy endpoints for all apps are configured in `services/proxy/app-config.yaml`.

MCP clients connect to <http://localhost:7018/api/mcp-actions/v1> and need the token of a
Backstage user. The plugins whose actions they can use are listed in `backend.actions` in
`services/mcp-actions/app-config.yaml`.

The apps sign and verify service tokens with a shared key pair, which is created
in `data/keys` on the first start.

### Configuration

If `GITHUB_TOKEN` is set on the host, it is passed on to the apps that have a
GitHub integration.

Stop everything:

```sh
podman compose down
```

The databases are stored in `data/postgres` and survive a restart. To start from
scratch, stop everything and delete that folder. The files belong to a user inside
the container, so this needs `podman unshare`:

```sh
podman unshare rm -rf data/postgres
```

This setup is for local experiments only: it uses guest sign-in and a hardcoded
database password. All ports are only reachable from your own machine.
