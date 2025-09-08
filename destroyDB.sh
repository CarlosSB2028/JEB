#!/bin/bash
sqlite3 data/sqlite/app.sqlite < DestroyDatabase.sql

echo "database succesfully deleted."
echo "Tables created:"

sqlite3 data/sqlite/app.sqlite < CreateDatabase.sql