### Initialize :
``` Bash
# Create empty DB
docker run --name postgres -e POSTGRES_PASSWORD=password -e POSTGRES_USER=user -e POSTGRES_DB=smartcity -p 5432:5432 --rm -d postgres
# Init DB and fill with test data
npm run initDB
# Run
npm run dev
```
