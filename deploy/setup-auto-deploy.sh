#!/usr/bin/env bash
# One-shot setup for automatic Khimbo deploys on archius.
# Run:  curl -fsSL <raw url of this file> | sudo bash
# Installs /usr/local/bin/khimbo-deploy, a systemd timer that runs it every 5 minutes as khimbo,
# a sudoers rule so khimbo can restart the app, then runs one deploy. Safe to run again.
set -euo pipefail

[[ $EUID -eq 0 ]] || { echo "Run me with sudo." >&2; exit 1; }
id khimbo >/dev/null 2>&1 || { echo "User khimbo is missing." >&2; exit 1; }
[[ -s /srv/khimbo/shared/.env ]] || { echo "/srv/khimbo/shared/.env is missing." >&2; exit 1; }
command -v flock >/dev/null || { echo "flock (util-linux) is missing." >&2; exit 1; }

step() { printf '\n==> %s\n' "$*"; }

step "Giving /srv/khimbo to khimbo"
chown -R khimbo:khimbo /srv/khimbo

step "Installing /usr/local/bin/khimbo-deploy"
cat > /usr/local/bin/khimbo-deploy <<'DEPLOY'
#!/usr/bin/env bash
# Pull-based deploy for archius. Safe to run every few minutes from khimbo-deploy.timer:
# it does nothing unless GitHub has a release that is not on the server yet.
set -euo pipefail

APP_ROOT="${KHIMBO_APP_ROOT:-/srv/khimbo}"
RELEASES_DIR="$APP_ROOT/releases"
SHARED_DIR="$APP_ROOT/shared"
CURRENT_LINK="$APP_ROOT/current"
TOKEN_FILE="$SHARED_DIR/github-token"
FAILED_FILE="$SHARED_DIR/failed-release"
LOCK_FILE="$SHARED_DIR/deploy.lock"
REPO="${KHIMBO_GITHUB_REPO:-nischalraii/khimbo-noobowl-rust}"
HEALTH_URL="${KHIMBO_HEALTH_URL:-http://127.0.0.1:8010/up}"
ASSET="khimbo-linux-x86_64.tar.gz"
CHECKSUM_FILE="$ASSET.sha256"
KEEP_RELEASES=5
SERVICES=(khimbo-web khimbo-queue khimbo-reverb)

log() {
    printf '[khimbo-deploy] %s\n' "$*"
}

fail() {
    printf '[khimbo-deploy] error: %s\n' "$*" >&2
    exit 1
}

restart_service() {
    local service="$1"

    if [[ "${EUID}" -eq 0 ]]; then
        systemctl restart "$service"
    else
        sudo -n systemctl restart "$service"
    fi
}

# Restart only the units that are installed and enabled, so a server without Reverb or the queue still deploys.
restart_services() {
    local service
    for service in "${SERVICES[@]}"; do
        if systemctl is-enabled --quiet "$service" 2>/dev/null; then
            log "Restarting $service"
            restart_service "$service"
        fi
    done
}

healthy() {
    for _ in $(seq 1 20); do
        if curl -fs -o /dev/null --max-time 3 "$HEALTH_URL"; then
            return 0
        fi
        sleep 1
    done
    return 1
}

[[ -d "$RELEASES_DIR" ]] || fail "Releases directory missing: $RELEASES_DIR"
[[ -d "$SHARED_DIR/storage" ]] || fail "Shared storage directory missing: $SHARED_DIR/storage"
[[ -s "$SHARED_DIR/.env" ]] || fail "Shared .env missing: $SHARED_DIR/.env"

# One deploy at a time (the timer and a manual run could overlap).
exec 9>"$LOCK_FILE"
flock -n 9 || { log "Another deploy is running, skipping"; exit 0; }

api_headers=(
    -H "Accept: application/vnd.github+json"
    -H "X-GitHub-Api-Version: 2022-11-28"
)
# The repository is public, so the token is optional. It raises the API limit from 60 to 5000 requests an hour.
if [[ -r "$TOKEN_FILE" ]]; then
    token="$(<"$TOKEN_FILE")"
    token="${token//[[:space:]]/}"
    if [[ -n "$token" ]]; then
        api_headers+=(-H "Authorization: Bearer $token")
    fi
fi

release_json="$(curl -fsSL --max-time 30 "${api_headers[@]}" "https://api.github.com/repos/$REPO/releases?per_page=1")"
tag="$(printf '%s' "$release_json" | grep -oE '"tag_name"[[:space:]]*:[[:space:]]*"[^"]+"' | head -n 1 | sed -E 's/.*"([^"]+)"$/\1/')"
[[ -n "$tag" ]] || fail "Could not read a release tag from the GitHub API"
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || fail "Unexpected release tag: $tag"

release_dir="$RELEASES_DIR/$tag"
current_dir=""
if [[ -L "$CURRENT_LINK" ]]; then
    current_dir="$(readlink -f "$CURRENT_LINK")"
fi

# Already on the server (live, or kept after a manual rollback): nothing to do.
if [[ -e "$release_dir" ]]; then
    exit 0
fi
# Failed its health check before: wait for the next release instead of retrying every run.
if [[ -f "$FAILED_FILE" && "$(<"$FAILED_FILE")" == "$tag" ]]; then
    exit 0
fi

log "New release $tag (current: ${current_dir##*/})"

workspace="$(mktemp -d)"
created_release=0
cleanup() {
    rm -rf -- "$workspace"
    if [[ "$created_release" -eq 1 && -d "$release_dir" ]]; then
        rm -rf -- "$release_dir"
    fi
}
trap cleanup EXIT

download_url="https://github.com/$REPO/releases/download/$tag"

# The release can show up a few seconds before its files finish uploading; a failed download is retried next run.
log "Downloading"
curl -fsSL --max-time 300 -o "$workspace/$ASSET" "$download_url/$ASSET"
curl -fsSL --max-time 30 -o "$workspace/$CHECKSUM_FILE" "$download_url/$CHECKSUM_FILE"

log "Verifying sha256"
(
    cd "$workspace"
    sha256sum --check --quiet "$CHECKSUM_FILE"
)

log "Unpacking into $release_dir"
mkdir -p "$release_dir"
created_release=1
tar -xzf "$workspace/$ASSET" -C "$release_dir" --strip-components=1
[[ -x "$release_dir/khimbo" ]] || fail "Release archive did not contain ./khimbo"
[[ -d "$release_dir/resources/views" ]] || fail "Release archive did not contain resources/views"

ln -sfn "$SHARED_DIR/storage" "$release_dir/storage"
ln -sfn "$SHARED_DIR/.env" "$release_dir/.env"

log "Running migrations"
(
    cd "$release_dir"
    ./khimbo migrate --force
)

# Swap the link atomically: build it next to current, then rename over it.
switch_to() {
    ln -sfn "$1" "$CURRENT_LINK.new"
    mv -T "$CURRENT_LINK.new" "$CURRENT_LINK"
}

log "Switching current to $tag"
switch_to "$release_dir"
created_release=0
restart_services

if ! healthy; then
    printf '%s\n' "$tag" > "$FAILED_FILE"
    if [[ -n "$current_dir" && -d "$current_dir" ]]; then
        log "Health check failed at $HEALTH_URL, rolling back to ${current_dir##*/}"
        switch_to "$current_dir"
        restart_services
        rm -rf -- "$release_dir"
        healthy || fail "Rolled back, but ${current_dir##*/} is not healthy either"
    fi
    fail "Release $tag failed its health check (migrations, if any, stay applied)"
fi
rm -f -- "$FAILED_FILE"

log "Keeping the newest $KEEP_RELEASES releases"
mapfile -t all_releases < <(
    find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' \
        | sort -nr \
        | cut -d' ' -f2-
)
for ((i = KEEP_RELEASES; i < ${#all_releases[@]}; i++)); do
    if [[ "${all_releases[i]}" != "$release_dir" ]]; then
        rm -rf -- "${all_releases[i]}"
    fi
done

log "Deployed $tag"
DEPLOY
chmod 755 /usr/local/bin/khimbo-deploy

step "Allowing khimbo to restart the app units"
systemctl_bin="$(command -v systemctl)"
sudoers_tmp="$(mktemp)"
printf 'khimbo ALL=(root) NOPASSWD: %s restart khimbo-web, %s restart khimbo-queue, %s restart khimbo-reverb\n' \
    "$systemctl_bin" "$systemctl_bin" "$systemctl_bin" > "$sudoers_tmp"
visudo -cf "$sudoers_tmp" >/dev/null
install -m 440 -o root -g root "$sudoers_tmp" /etc/sudoers.d/khimbo-deploy
rm -f "$sudoers_tmp"

step "Installing the systemd service and timer"
cat > /etc/systemd/system/khimbo-deploy.service <<'UNIT'
[Unit]
Description=Deploy the newest Khimbo Noobowl release from GitHub
Wants=network-online.target
After=network-online.target postgresql.service

[Service]
Type=oneshot
User=khimbo
Group=khimbo
ExecStart=/usr/local/bin/khimbo-deploy
UNIT
cat > /etc/systemd/system/khimbo-deploy.timer <<'UNIT'
[Unit]
Description=Check GitHub for a new Khimbo Noobowl release every 5 minutes

[Timer]
OnBootSec=2min
OnCalendar=*:0/5
RandomizedDelaySec=30
Unit=khimbo-deploy.service

[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now khimbo-deploy.timer

step "Running one deploy now"
if systemctl start khimbo-deploy.service; then
    result="OK"
else
    result="FAILED"
fi
journalctl -u khimbo-deploy.service -n 25 --no-pager -o cat || true

step "Deploy $result. Live release: $(readlink /srv/khimbo/current | xargs basename)"
systemctl list-timers khimbo-deploy.timer --no-pager | head -n 2
echo
echo "From now on, every merge to main goes live about 5 minutes after CI is green."
echo "Watch:    journalctl -u khimbo-deploy -f"
echo "Deploy now: sudo systemctl start khimbo-deploy"
