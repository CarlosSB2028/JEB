#!/bin/bash
sqlite3 backend/db.sqlite < DestroyDatabase.sql

sqlite3 backend/db.sqlite < CreateDatabase.sql