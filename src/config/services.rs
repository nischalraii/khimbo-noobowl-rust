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
