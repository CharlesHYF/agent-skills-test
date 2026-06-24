#!/bin/sh
set -e

if [ "${WAIT_FOR_DATABASE:-1}" = "1" ]; then
python - <<'PY'
import os
import sys
import time

import pymysql

host = os.environ.get("DB_HOST", "localhost")
port = int(os.environ.get("DB_PORT", "3306"))
user = os.environ.get("DB_USER", "root")
password = os.environ.get("DB_PASSWORD", "")
database = os.environ.get("DB_NAME", "home_appliances")
retries = int(os.environ.get("DB_WAIT_RETRIES", "60"))

for attempt in range(1, retries + 1):
    try:
        conn = pymysql.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            charset="utf8mb4",
            connect_timeout=3,
            autocommit=True,
        )
        with conn.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{database}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        conn.close()
        print(f"MySQL is ready: {host}:{port}/{database}")
        break
    except Exception as exc:
        if attempt == retries:
            print(f"MySQL is not ready after {retries} attempts: {exc}", file=sys.stderr)
            sys.exit(1)
        time.sleep(2)
PY
fi

if [ "${WAIT_FOR_REDIS:-1}" = "1" ]; then
python - <<'PY'
import os
import sys
import time

import redis

host = os.environ.get("REDIS_HOST", "127.0.0.1")
port = int(os.environ.get("REDIS_PORT", "6379"))
database = int(os.environ.get("REDIS_CACHE_DB", "9"))
retries = int(os.environ.get("REDIS_WAIT_RETRIES", "60"))

for attempt in range(1, retries + 1):
    try:
        redis.Redis(
            host=host,
            port=port,
            db=database,
            socket_connect_timeout=3,
        ).ping()
        print(f"Redis is ready: {host}:{port}/{database}")
        break
    except Exception as exc:
        if attempt == retries:
            print(f"Redis is not ready after {retries} attempts: {exc}", file=sys.stderr)
            sys.exit(1)
        time.sleep(2)
PY
fi

if [ "${RUN_MIGRATIONS:-0}" = "1" ]; then
    python manage.py migrate --run-syncdb --noinput
fi

if [ "${COLLECT_STATIC:-0}" = "1" ]; then
    python manage.py collectstatic --noinput
fi

exec "$@"
