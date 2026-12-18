use laravel::testing::prelude::*;

const TEST_DATABASE_URL: &str = concat!(
    "sqlite://",
    env!("CARGO_MANIFEST_DIR"),
    "/storage/app/testing.sqlite?mode=rwc"
);

#[tokio::test]
async fn the_dev_kit_returns_404_in_production() -> laravel::Result<()> {
    let app = app::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("APP_ENV", "production"),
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
        .create();

    app.scope(laravel::db::migrate).await?;
    app.get("/dev/kit").await.assert_not_found();

    Ok(())
}
