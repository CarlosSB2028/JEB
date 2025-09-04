#!/bin/bash
sqlite3 backend/file:./db.sqlite < DestroyDatabase.sql

echo "database succesfully deleted."
echo "Tables created:"

sqlite3 backend/file:./db.sqlite < CreateDatabase.sql