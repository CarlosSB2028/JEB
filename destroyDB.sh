#!/usr/bin/env bash
set -euo pipefail

DIR="backend/data/sqlite"
DB="$DIR/app.sqlite"
SQLITE_CMD="sqlite3"

if ! command -v "$SQLITE_CMD" >/dev/null 2>&1; then
	echo "Error: sqlite3 is not installed or not in PATH. Install sqlite3 and retry." >&2
	exit 1
fi


mkdir -p "$DIR"

# Ensure DB file exists (sqlite3 will create it when running SQL but some systems need the dir)
if [ ! -f "$DB" ]; then
	echo "No DB file found at $DB — creating an empty database file"
	"$SQLITE_CMD" "$DB" "VACUUM;" >/dev/null 2>&1 || true
fi

if [ ! -f DestroyDatabase.sql ]; then
	echo "Error: DestroyDatabase.sql not found in repo root" >&2
	exit 1
fi

echo "Running DestroyDatabase.sql..."
"$SQLITE_CMD" "$DB" < DestroyDatabase.sql

echo "database successfully deleted."
echo "Running CreateDatabase.sql to recreate schema..."

if [ ! -f CreateDatabase.sql ]; then
	echo "Error: CreateDatabase.sql not found in repo root" >&2
	exit 1
fi

echo "Running CreateDatabase.sql..."
"$SQLITE_CMD" "$DB" < CreateDatabase.sql

echo "Tables created:"
"$SQLITE_CMD" "$DB" ".tables"

UPLOAD_DIR="backend/uploads"
if [ -d "$UPLOAD_DIR" ]; then
	echo "Deleting all files in $UPLOAD_DIR..."
	rm -rf "$UPLOAD_DIR"/*
	echo "All files in $UPLOAD_DIR deleted."
else
	echo "$UPLOAD_DIR does not exist, skipping deletion."
fi

echo "Done."

