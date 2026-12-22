#!/bin/sh
# starts the GraphQL Workshop: docker, the containers, then the game in the browser.
#   ./start.sh        start everything
#   ./start.sh stop   stop everything again
set -e
cd "$(dirname "$0")"

GAME_URL="http://localhost:3001"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is not installed. Get Docker Desktop here: https://www.docker.com/products/docker-desktop/"
  exit 1
fi

if [ "$1" = "stop" ]; then
  docker compose down
  echo "Stopped."
  exit 0
fi

# start docker if the engine isn't running yet, then wait for it (2 minutes max)
if ! docker info >/dev/null 2>&1; then
  case "$(uname)" in
    Darwin)
      echo "Starting Docker Desktop..."
      open -a Docker
      ;;
    *)
      echo "Docker is not running. On Linux start it with: sudo systemctl start docker"
      ;;
  esac
  printf "Waiting for Docker"
  tries=0
  until docker info >/dev/null 2>&1; do
    tries=$((tries + 1))
    if [ "$tries" -gt 60 ]; then
      echo
      echo "Docker didn't start within 2 minutes. Start it by hand, then run ./start.sh again."
      exit 1
    fi
    printf "."
    sleep 2
  done
  echo
fi

echo "Building and starting the game (the first time takes a few minutes)..."
if ! docker compose up -d --build; then
  echo
  echo "Could not start the containers."
  echo "- Is port 3001 or 4000 already in use? Stop the other program, then try again."
  echo "- The first build needs internet to download the base images."
  exit 1
fi

# nginx needs a moment after "up", otherwise the browser shows an error page
printf "Waiting for the game"
tries=0
until curl -s -o /dev/null "$GAME_URL"; do
  tries=$((tries + 1))
  if [ "$tries" -gt 60 ]; then
    echo
    echo "The game doesn't answer. Check the logs with: docker compose logs game"
    exit 1
  fi
  printf "."
  sleep 1
done
echo

case "$(uname)" in
  Darwin) open "$GAME_URL" ;;
  *) xdg-open "$GAME_URL" >/dev/null 2>&1 || true ;;
esac

echo
echo "The game runs on $GAME_URL"
echo "Stop it with: ./start.sh stop"
