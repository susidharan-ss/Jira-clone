#!/usr/bin/env bash
# Runs the backend tests. The tests need PostgreSQL (taskflow_test on localhost:5432).
# If a database is already reachable (local docker compose), it is used as is. Otherwise, on a
# Linux CI runner, the runner's own PostgreSQL service is started and the role and database are created.
set -euo pipefail

cd "$(dirname "$0")/.."

db_up() {
  if command -v pg_isready >/dev/null 2>&1; then
    pg_isready -q -h localhost -p 5432
  else
    # No postgres client tools (e.g. Windows Git Bash): probe the port instead.
    (exec 3<>/dev/tcp/localhost/5432) 2>/dev/null
  fi
}

if ! db_up; then
  if ! command -v sudo >/dev/null 2>&1 || ! command -v service >/dev/null 2>&1; then
    echo "PostgreSQL is not reachable on localhost:5432. Run: docker compose up -d postgres" >&2
    exit 1
  fi
  sudo service postgresql start
  for _ in $(seq 1 30); do db_up && break; sleep 1; done
  sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='taskflow'" | grep -q 1 \
    || sudo -u postgres psql -c "CREATE ROLE taskflow LOGIN SUPERUSER PASSWORD 'taskflow'"
  sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='taskflow_test'" | grep -q 1 \
    || sudo -u postgres createdb -O taskflow taskflow_test
fi

python -m pytest -q
