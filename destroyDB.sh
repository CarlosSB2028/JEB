#!/bin/bash
sqlite3 backend/db.sqlite < DestroyDatabase.sql

echo "database succesfully deleted."
echo "Tables created:"

sqlite3 backend/db.sqlite < CreateDatabase.sql