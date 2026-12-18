# Deploy and staging on archius

These files are installed by the owner on the home server `archius` (Arch Linux). The agent does not install them.
The staging site is `https://khimbo-staging.nischalrai.name.np`, served through the existing Cloudflare Tunnel
`archius` and Caddy on `:80`.

Layout on the server:

- `/srv/khimbo/releases/<tag>/`: one unpacked GitHub release per deploy (`khimbo`, `public/`, `resources/views/`).
- `/srv/khimbo/current`: symlink to the active release.
- `/srv/khimbo/shared/.env`: server environment, linked into each release.
- `/srv/khimbo/shared/storage`: Laravel storage, linked into each release.
- `/srv/khimbo/shared/github-token`: read-only GitHub token used by `khimbo-deploy`.

All app processes run as the system user `khimbo`. The app listens on `127.0.0.1:8010` and Reverb on `127.0.0.1:8081`;
only Caddy on `:80` is reached by the tunnel.

## One-time setup

### 1. System user and directories

```bash
sudo useradd --system --user-group --home-dir /srv/khimbo --shell /usr/bin/bash khimbo
sudo install -d -o khimbo -g khimbo /srv/khimbo /srv/khimbo/releases /srv/khimbo/shared
sudo install -d -o khimbo -g khimbo /srv/khimbo/shared/storage
```

### 2. PostgreSQL role and database

The app role is `khimbo_rust`. For staging, use the `khimbo_dev` database (the production `khimbo_rust` database is
created in the go-live runbook, task 05-02).

```bash
sudo -u postgres createuser --login --pwprompt khimbo_rust
sudo -u postgres createdb -O khimbo_rust khimbo_dev
```

### 3. Shared `.env`

Create `/srv/khimbo/shared/.env` from `.env.example` with staging values. Use long random values for
`APP_KEY`, `REVERB_APP_KEY` and `REVERB_APP_SECRET` (the browser only receives the public app key).

```ini
APP_NAME="Khimbo Noobowl"
APP_ENV=staging
APP_KEY=<application-key>
APP_DEBUG=false
APP_URL=https://khimbo-staging.nischalrai.name.np
APP_TIMEZONE=Asia/Kathmandu

SERVER_HOST=127.0.0.1
SERVER_PORT=8010

DB_CONNECTION=postgres
DATABASE_URL='postgres://khimbo_rust:<db-password>@127.0.0.1/khimbo_dev'

SESSION_DRIVER=database
SESSION_LIFETIME=120
CACHE_STORE=database
QUEUE_CONNECTION=database

BROADCAST_CONNECTION=reverb
REVERB_APP_ID=khimbo-staging
REVERB_APP_KEY=<public-app-key>
REVERB_APP_SECRET=<app-secret>
REVERB_HOST=khimbo-staging.nischalrai.name.np
REVERB_PORT=443
REVERB_SCHEME=https
REVERB_SERVER_HOST=127.0.0.1
REVERB_SERVER_PORT=8081
# Hostname only: Reverb matches this against the browser Origin host.
REVERB_APP_ALLOWED_ORIGINS=khimbo-staging.nischalrai.name.np

FILESYSTEM_DISK=local
INERTIA_SSR=false
```

`REVERB_APP_ALLOWED_ORIGINS` is the staging site's own host, not `*`. Laravel Rust's Reverb matches hostnames from the
browser `Origin` header (no scheme or port), so the bare hostname above is the correct form for
`https://khimbo-staging.nischalrai.name.np`.

Keep the file private:

```bash
sudo chown khimbo:khimbo /srv/khimbo/shared/.env
sudo chmod 600 /srv/khimbo/shared/.env
```

The public Reverb settings are sent to the browser in a shared Inertia prop and injected into `app.html`, so the
CI-built front-end does not need the server's `.env` at build time.

### 4. GitHub release token

Create a fine-grained GitHub token for `nischalraii/khimbo-noobowl-rust` with **Contents: Read-only** and store it:

```bash
sudo -u khimbo bash -c 'umask 077; read -rsp "GitHub token: " token; printf "%s" "$token" > /srv/khimbo/shared/github-token; echo'
```

The token must be able to list releases and read release assets.

### 5. systemd units

```bash
sudo install -m 644 deploy/khimbo-web.service /etc/systemd/system/khimbo-web.service
sudo install -m 644 deploy/khimbo-queue.service /etc/systemd/system/khimbo-queue.service
sudo install -m 644 deploy/khimbo-reverb.service /etc/systemd/system/khimbo-reverb.service
sudo install -m 644 deploy/khimbo-schedule.service /etc/systemd/system/khimbo-schedule.service
sudo install -m 644 deploy/khimbo-schedule.timer /etc/systemd/system/khimbo-schedule.timer
sudo install -m 755 deploy/khimbo-deploy /usr/local/bin/khimbo-deploy
sudo systemctl daemon-reload
sudo systemctl enable --now khimbo-web khimbo-queue khimbo-reverb
sudo systemctl enable --now khimbo-schedule.timer
```

`khimbo-schedule.timer` runs `khimbo schedule:run` every minute. The deploy script restarts the three long-running
services (`khimbo-web`, `khimbo-queue`, `khimbo-reverb`).

Allow the `khimbo` user to restart only those three units when running `khimbo-deploy` as `khimbo`:

```bash
sudo tee /etc/sudoers.d/khimbo-deploy >/dev/null <<'EOF'
khimbo ALL=(root) NOPASSWD: /usr/bin/systemctl restart khimbo-web, /usr/bin/systemctl restart khimbo-queue, /usr/bin/systemctl restart khimbo-reverb
EOF
sudo chmod 440 /etc/sudoers.d/khimbo-deploy
```

Check the path with `command -v systemctl` and adjust the sudoers file if it is not `/usr/bin/systemctl`.

### 6. Cloudflare Tunnel hostname and Caddy

In the existing `archius` tunnel, add a public hostname:

- `khimbo-staging.nischalrai.name.np` → `http://localhost:80`

WebSockets need no extra tunnel setting. Then install the Caddy site and reload:

```bash
sudo install -m 644 deploy/khimbo-staging.caddy /etc/caddy/sites/khimbo-staging.caddy
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Caddy sends `/app/*` to Reverb at `127.0.0.1:8081` and everything else to the app at `127.0.0.1:8010`.

## Deploying

Deploys are automatic. `khimbo-deploy.timer` runs `khimbo-deploy` as `khimbo` every 5 minutes. Each merge to `main`
makes CI publish a release, so it is live a few minutes after CI goes green.

Install the timer once (after the units and sudoers file above):

```bash
sudo install -m 755 deploy/khimbo-deploy /usr/local/bin/khimbo-deploy
sudo install -m 644 deploy/khimbo-deploy.service /etc/systemd/system/khimbo-deploy.service
sudo install -m 644 deploy/khimbo-deploy.timer /etc/systemd/system/khimbo-deploy.timer
sudo systemctl daemon-reload
sudo systemctl enable --now khimbo-deploy.timer
```

Watch it with `journalctl -u khimbo-deploy -f`, or deploy right now with `sudo systemctl start khimbo-deploy`.

Each run:

1. reads the newest release from GitHub (the repo is public, so `shared/github-token` is optional; it only raises
   the API rate limit);
2. stops quietly if that release is already in `releases/`, or if it is the tag in `shared/failed-release`;
3. downloads `khimbo-linux-x86_64.tar.gz` and its `.sha256` and verifies the checksum;
4. unpacks it into `/srv/khimbo/releases/<tag>` and links `storage` and `.env` from `/srv/khimbo/shared/`;
5. runs `./khimbo migrate --force` in the new release;
6. switches `/srv/khimbo/current` to the new release atomically;
7. restarts whichever of `khimbo-web`, `khimbo-queue` and `khimbo-reverb` are enabled;
8. checks `http://127.0.0.1:8010/up` for 20 seconds. If it fails, it switches back to the previous release,
   restarts again, writes the tag to `shared/failed-release` so the timer does not retry it, and exits with an error;
9. keeps the newest 5 release directories.

If a step before the symlink switch fails, the incomplete release directory is removed, `current` is unchanged and the
next run tries again. `khimbo` needs write access to `/srv/khimbo`, `releases/` and `shared/`.

### Reverb smoke test on staging

Open `https://khimbo-staging.nischalrai.name.np/dev/kit` in two browser tabs. Press **Send test broadcast** in one tab;
`TestBroadcast` arrives in both tabs over the private `dev.test` channel within a couple of seconds. The button and
channel are available only when `APP_ENV` is `local` or `staging`, and the page returns 404 in production.

## Rollback

List the releases, newest first:

```bash
ls -1dt /srv/khimbo/releases/* | head -n 5
```

Point `current` at the previous good release and restart the three services:

```bash
sudo -u khimbo ln -sfn /srv/khimbo/releases/<previous-tag> /srv/khimbo/current
sudo systemctl restart khimbo-web khimbo-queue khimbo-reverb
```

The timer leaves this alone: the newest release still exists in `releases/`, so it is not deployed again. The next
merge to `main` deploys as usual. To go forward again by hand, delete the newest release directory and run
`sudo systemctl start khimbo-deploy`.

Migrations are forward-only. Rolling back the code does not undo schema changes; if a release changed the schema in a
way the old code cannot read, restore the database backup as well.
