#!/usr/bin/env bash
# Runs the backend tests on a CI runner. The tests need PostgreSQL (taskflow_test on localhost:5432).
# If a database is already reachable (local docker compose), it is used as is. Otherwise the
# runner's own PostgreSQL service is started and the role and database are created.
set -euo pipefail

if ! pg_isready -q -h localhost -p 5432; then
  sudo service postgresql start
  for _ in $(seq 1 30); do pg_isready -q -h localhost -p 5432 && break; sleep 1; done
  sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='taskflow'" | grep -q 1 \
    || sudo -u postgres psql -c "CREATE ROLE taskflow LOGIN SUPERUSER PASSWORD 'taskflow'"
  sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='taskflow_test'" | grep -q 1 \
    || sudo -u postgres createdb -O taskflow taskflow_test
fi

cd "$(dirname "$0")/.."
python -m pytest -q
