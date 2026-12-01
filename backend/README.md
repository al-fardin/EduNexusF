# Go backend

The Go module path remains `github.com/edunexus/edunexus`. Moving the module into
this directory does not change package imports or API routes.

- `apps/`: API and administration entry points.
- `internal/`: services, handlers, repositories, infrastructure and tests.
- `docs/`: generated Swagger Go, JSON and YAML files.
- `sqlc.yaml`: reads the shared SQL in `../database/` and generates the existing
  `internal/platform/database/sqlc` package.

## Run locally

```powershell
cd F:\EduNexus\backend
go run .
```

The entry point uses the repository root as its runtime working directory, so
the existing root `.env`, `uploads/` and relative paths keep working. The original
`go run ./backend/apps/api` command from the repository root remains supported.

Start infrastructure separately with `docker compose up` from `F:\EduNexus`.
Start the frontend separately with `npm run dev` from `F:\EduNexus\frontend`.
The frontend uses port 3000 and proxies API requests to port 8080 by default.

## Verify

These commands can run from the repository root:

```powershell
go vet ./backend/internal/... ./backend/apps/...
go test -p 1 ./backend/internal/... ./backend/apps/...
```

Set `EDUNEXUS_TEST_DATABASE_URL` to the isolated `edunexus_features` database to
include integration tests. Database scripts are documented in
[scripts](../scripts/README.md). No migration is required for this folder change.

Generate SQL bindings from this directory with `sqlc generate`. The deployment
Dockerfile copies this module into its builder; runtime paths inside the final
image remain unchanged.
