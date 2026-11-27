#!/bin/sh
# Loads supabase/store-demo.sql into the LOCAL database for your account (store screenshots).
# Usage: npm run db:store-demo -- you@uottawa.ca
set -e
if [ -z "$1" ]; then echo "Usage: npm run db:store-demo -- you@uottawa.ca" >&2; exit 1; fi
docker exec -i supabase_db_lock-in psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q -v me_email="$1" < supabase/store-demo.sql
