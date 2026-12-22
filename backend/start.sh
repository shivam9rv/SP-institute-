#!/bin/sh
set -e

alembic upgrade head
python -m app.seed.run

HOST="${API_HOST:-0.0.0.0}"
if [ -n "$RAILWAY_ENVIRONMENT" ]; then
  HOST="::"
fi

exec uvicorn app.main:app --host "$HOST" --port "${PORT:-8000}"
