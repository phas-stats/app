# Monolithic Web App for Phasmophobia Metrics Collection Website

## Flow Chart

![chart](images/chart.png)

The web app comprises of five main components:

* Backend: itself and Scheduler;
* Frontend;
* DB Management: PostgrSQL, Redis, Migration Manager;
* Monitoring: Prometheus, Grafana: Dashboard, Loki, Alloy;
* CI: Docker, Nginx Proxy Manager

## Project Structure

Every files are at ./src:

* Frontend:
    * app: frontend nextjs page routing
    * components: logically reusable parts of the frontend
    * providers: providers or context managers whose variables have to be persistent across specific pages
    * services/be/api.ts: API client for backend interaction
    * types: declaration of AppError
    * utils/mapping: maps for items depicted on the frontend
    * utils
* Backend:
    * server.ts: the backend server with the routing logic
    * knexfile.ts: the config for the migration manager
    * config.ts: the config for the backend
    * utils
    * services/steam/api.ts: API client for interaction with Steam API
    * services/scheduler: declaration of the scheduler jobs and initialization
    * schemas: type and data compliance with zod
    * routes
    * monitoring
    * migrations: migration and initialization files for knex
    * middleware
    * interfaces
    * db: databases connectors and DALs

## Deployment

1. .env has to be run with the following values (they can be all changed):
```plaintext
NODE_ENV=<dev/prod>

STEAM_API_KEYS=<Steam API keys to interact with the API>
APP_ID=<the desired application id, in the case of the app - 739630>

POSTGRES_DB=<database name>

POSTGRES_USER=<databse user which is used to access the data>
POSTGRES_PASSWORD=

POSTGRES_SUPERUSER=<databse user which is used to manage database, tables creation>
POSTGRES_SUPERUSER_PASSWORD=

POSTGRES_HOST=localhost
POSTGRES_PORT=5432

REDIS_HOST=localhost
REDIS_PORT=6379

API_PORT=<backend app port>
API_HOST=<backend app host>
FE_PORT=<frontend app port>
FE_HOST=<frontend app host; domain>

API_BASE_URI=/api

ENCRYPTION_HASH=<the hash is used to decrypt save files and get the raw data; it is a common knowledge for Phasmophobia>

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXP=
JWT_REFRESH_EXP=
SESSION_SECRET=

GRAFANA_ADMIN_PASSWORD=<the password for grafana admin panel>
GRAFANA_ADMIN_USER=<the username for grafana admin panel>

SITE_DOMAIN=<the domain where the app is hosted; configured via NPM>
NEXT_PUBLIC_SITE_DOMAIN=<the same variable as SITE_DOMAIN, but so it is accesible on the FE>
```

2. Install docker, docker compose on a machine and run:

```shell
docker compose up --build -d
```

3. Access Nginx Proxy Manager web panel on the http://ipaddress:8081, change the password and the username. Configure the routing from the IP address to the domain you are using. If you are willing to use grafana and cloudbeaver, then you have to make routes on subdomain as well. The domain settings have to be configured separately on the website of the provider.

## Use of the App

It is granted under the MIT License.

## The Idea

The main idea of the app is to bring the competitive element to Phasmophobia based on the in-game metrics.

There is a certain point in the game where a player can consistently identify a ghost only by its behaviour on the hardest custom difficulties, so basically, there is not much room to grow after you reach it. Especially, I personally do not think that it is hard to reach that point, since there are miryads of tutorials on how to identify a ghost. Therefore, the website was supposed to resolve the issue.

## Reasons to Discontinue

The website has been operating for over 9 months, starting from September 2025, and prior to that it has been in development from the idea to the full-fledged implementation for 5 months. The website has accumulated only 27 players who have been willing to log in with their Steam account and upload the stats to the leaderboard. The amount of distinct save files uploaded without logging in Steam is 576 - roughly a 21 times increase.

The project is functioning, but has not the best project structure. One of the reasons for that is migration from React to NextJS for out-of-the-box SEO compatibility, since react-helmet and its async counterpart have been discontinued for React 18+.

In the long run, SEO is what has saved the website for the most part. It is completely impossible to advertise the website on any large social media (reddit, twitter) platform with a freshly created account, since it is banned immediately, assuming you are up to trademark infringement or other shenanigans. The decision made by the automated system is unappealable, none of my emails were addressed by the support of the respective social media platforms. The request to be advertised on the official Phasmophobia Discord channel has been refused.

I do not receive any donations, and am the only one who supports the hosting of the server, and the domain.

Overall, the game follows a very clear direction - milking what is left of it, the very last cosmetics update (May 5, 2026) is the justification for my words. The very reason why this website was and is possible is that the statistics for players are very easy to access, and the developers haven't done anything with that for years. For years players are able to just get their save file, decode it, change any value they want and then encode it again - no client-to-server verification is in place, no APIs to properly access the verified data.

To sum up, the player base is mostly casual and do not need other ways to compete with other players; the game is currently following the model of attracting more new players who bring money instead of the old ones who just continue playing the game, and since there are no in-game trasanctions, it is rather illogical to do so from the business point of view; and recently with the hosting prices and public IP adresses almost doubled in comparison with the moment I started the website, the satisfaction I gain from running it is rather low.