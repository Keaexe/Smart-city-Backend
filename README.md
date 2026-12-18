## Commands
### Launch :
``` Bash
docker compose up
```
### Dev launch :
``` Bash
npm run dev
```
### Reset DB :
``` Bash
npm run resetDB
```
### Access to the logs :
Access to the maintenance logs is handled through Errsole.

Errsole use native nodejs console API to register activity in the same PostgreSQL DB we use.

Register an Errsole admin at `http://loclahost:8001` when launching the project for the first time.