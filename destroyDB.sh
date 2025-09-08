#!/bin/bash
sqlite3 backend/data/sqlite/app.sqlite < DestroyDatabase.sql

echo "database successfully deleted."
echo "Tables created:"

sqlite3 backend/data/sqlite/app.sqlite < CreateDatabase.sql