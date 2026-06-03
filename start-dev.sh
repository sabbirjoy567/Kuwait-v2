#!/bin/bash
cd /home/z/my-project

# Export DATABASE_URL from .env file (overrides system env)
export DATABASE_URL=$(grep '^DATABASE_URL=' .env | cut -d'=' -f2- | tr -d '"' | tr -d "'")

exec node node_modules/.bin/next dev -p 3000
