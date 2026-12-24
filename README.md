## Introduction
This is a part of school project (Smart-City). The app's name is "Switch Open". The goal of the app is to list open source alternative to proprietary software. The user can propose new content to make the list grow with time. **This is the project's API**. There is the (Admin-Panel)[https://github.com/Keaexe/Smart-city-Frontend], and there is the (Android-app)[https://github.com/Keaexe/Smart-city-Android].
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
