use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

/// Timezone used when showing times to people.
///
/// Stored timestamps stay in UTC; convert with `in_tz` when displaying.
#[derive(Debug, Clone, Section)]
pub struct Display {
    #[env("APP_TIMEZONE", default = "Asia/Kathmandu")]
    pub timezone: String,
}

/// Public Reverb settings handed to the browser at runtime.
///
/// CI builds the front-end without the server's `.env`, so these cannot rely on
/// Vite's build-time `VITE_REVERB_*` values alone. The app key is public.
#[derive(Debug, Clone, Section)]
pub struct ReverbPublic {
    #[env("REVERB_APP_KEY", default = "")]
    pub key: String,
    #[env("REVERB_HOST", default = "localhost")]
    pub host: String,
    #[env("REVERB_PORT", default = 8081)]
    pub port: u16,
    #[env("REVERB_SCHEME", default = "http")]
    pub scheme: String,
}

/// Initial owner credentials for the default seeder. Optional at boot so the
/// app runs without them; the seeder fails clearly if either is missing.
#[derive(Debug, Clone, Section)]
pub struct SeedAdmin {
    #[env("SEED_ADMIN_USERNAME")]
    pub username: Option<String>,
    #[env("SEED_ADMIN_PASSWORD")]
    pub password: Option<String>,
}
