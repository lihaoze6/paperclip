# Workturn Distribution

Workturn is independently packaged from the MIT-licensed Paperclip codebase.
Paperclip Cloud, Paperclip Labs, Paperclip Runner, upstream documentation,
community spaces, and protocol identifiers retain their official names.

## Source install

```sh
pnpm install
pnpm workturn --help
pnpm dev
```

The source command is `pnpm workturn`. After a managed install, the primary
command is `workturn`. The npm package also exposes `paperclipai` as a
compatibility command.

## Distribution boundary

New instances keep the existing `~/.paperclip` data-directory default. Set
`PAPERCLIP_HOME` to an existing data directory when taking over an existing
installation. The existing instance id, database connection, encryption keys,
storage, channel resources, and callback paths remain in use.

This repository does not define a newly published npm package or a Git-ref
installer. The package identity remains `paperclipai` so existing updates and
managed installs keep working. Deployment from this repository uses the source
checkout or a locally built container image until a Workturn release is
separately published.

## Update and rollback

```sh
workturn update --check
workturn update
workturn update --rollback
```

Managed updates keep the current and two previous payloads. Database
migrations are not reversed automatically. Restore the pre-update database
backup when a migration must be rolled back.

## Docker

Build a local image from this checkout:

```sh
docker build -t workturn:local .
```

New deployments can use `docker/docker-compose.workturn.yml` with
`WORKTURN_IMAGE=workturn:local`, or update the Workturn Quadlet file to use the
same local image tag.

Existing Compose deployments keep their original project name, service names,
environment variables, and volume names. Point the replacement image at the
existing `PAPERCLIP_HOME` volume and database. Do not create a new empty volume
during a migration.

## Compatibility

The data directory, environment variables, API paths, database schema,
Runner/MCP schemas, plugin contracts, and `X-Paperclip-*` protocol headers are
unchanged. Legacy `paperclipai` service names and managed install markers are
recognized during migration.
