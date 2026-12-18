# Hosting overrides for archius (wins over build-plan.md on hosting)

The build plan predates some services on the home server. Use these values.

| Build plan says | Use instead | Why |
|---|---|---|
| App on 127.0.0.1:8000 | `SERVER_HOST=127.0.0.1`, `SERVER_PORT=8010` | Vaultwarden already uses 8000 |
| Reverb on 127.0.0.1:8080 | `REVERB_SERVER_HOST=127.0.0.1`, `REVERB_SERVER_PORT=8081` | Keep clear of common ports; check with `ss -tlnp` |
| staging.khimbonoobowl.com.np | `khimbo-staging.nischalrai.name.np` | khimbonoobowl.com.np gets no new subdomains |
| GitHub Actions copies the build over SSH | archius **pulls** release artifacts (`deploy/khimbo-deploy`) | archius has no public SSH |
| Fresh site on the domain | Cutover in task 05-02: Caddy `www` block switches from the PHP app to `reverse_proxy 127.0.0.1:8010`; bare domain keeps redirecting to www | A PHP Laravel site already serves www |

## Server facts
- Arch Linux, Intel Celeron N3060 (2 cores, **no AVX/AVX2**), 3.7 GiB RAM, 6 GiB swap. Build for plain `x86-64`; never `target-cpu=native`.
- Caddy on :80 (plain http; Cloudflare Tunnel terminates HTTPS). Site files in `/etc/caddy/sites/*.caddy`. Caddy already trusts private ranges as proxies.
- PostgreSQL 18, `max_connections=30`. App role and db: `khimbo_rust` (production), `khimbo_dev` (development).
- Cloudflare Tunnel `archius` carries WebSockets with no extra setup.
- Production layout: `/srv/khimbo/{releases,current,shared}`, system user `khimbo`, systemd units `khimbo-web`, `khimbo-queue`, `khimbo-reverb`, `khimbo-schedule.timer`.
- Nightly `pg-backup` timer at 02:30 dumps every db in its `for db in ...` loop; add `khimbo_rust` there.
- Production env: `APP_URL=https://www.khimbonoobowl.com.np`, `REVERB_HOST=www.khimbonoobowl.com.np`, `REVERB_PORT=443`, `REVERB_SCHEME=https`.
