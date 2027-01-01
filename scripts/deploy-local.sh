#!/usr/bin/env bash
# Local CD job: rebuild the API image and replace the running container.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMAGE="ashlove-api:local"
NAME="ashlove-api"
PORT="${PORT:-4500}"

cd "$ROOT"

if ! docker info >/dev/null 2>&1; then
  echo "Docker Desktop is not running. Start Docker Desktop, then retry."
  exit 1
fi

echo "Building $IMAGE"
docker build -t "$IMAGE" .

echo "Replacing container $NAME"
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -p "${PORT}:4500" "$IMAGE" >/dev/null

echo "Waiting for /health"
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS "http://127.0.0.1:${PORT}/health"; then
    echo
    echo "Deployed: http://127.0.0.1:${PORT}"
    echo "Docs:     http://127.0.0.1:${PORT}/docs"
    exit 0
  fi
  sleep 1
done

echo "Health check failed"
docker logs "$NAME" || true
exit 1
