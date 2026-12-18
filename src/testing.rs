use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// Create a fresh application for tests, reading `.env.testing` or `.env` with the overrides below.
///
/// Tests always run on SQLite, whatever `.env` says: a developer's `.env` points at PostgreSQL,
/// whose dev role can't create the numbered test databases that `refresh_database` needs.
pub fn create() -> Application {
    configure().create()
}

/// A file under `storage/app` (git-ignored). `refresh_database` gives each concurrent test its
/// own numbered copy, such as `testing_1.sqlite`, and `mode=rwc` creates the file on first use.
const TEST_DATABASE_URL: &str = concat!(
    "sqlite://",
    env!("CARGO_MANIFEST_DIR"),
    "/storage/app/testing.sqlite?mode=rwc"
);

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_DEBUG", "true"),
            ("BCRYPT_ROUNDS", "4"),
            ("BROADCAST_CONNECTION", "discard"),
            ("CACHE_STORE", "memory"),
            ("FEATURE_STORE", "memory"),
            ("INERTIA_SSR", "false"),
            ("MAIL_MAILER", "log"),
            ("OTEL_SDK_DISABLED", "true"),
            ("QUEUE_CONNECTION", "sync"),
            ("SEARCH_ENGINE", "database"),
            ("SESSION_DRIVER", "memory"),
            ("SMS_SENDER", "log"),
            ("WORKFLOW_STORE", "memory"),
            ("DB_CONNECTION", "sqlite"),
            ("DATABASE_URL", TEST_DATABASE_URL),
        ])
        .refresh_database()
}
