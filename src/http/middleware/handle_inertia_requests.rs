use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::config::services::ReverbPublic;
use crate::models::User;
use crate::services::{Hours, Settings};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let config = laravel::config();
        let reverb = config.section::<ReverbPublic>();
        let user: Option<User> = request.user().await?;
        let staff = user.map(|user| {
            serde_json::json!({
                "name": user.name,
                "role": user.role,
            })
        });
        let cafe = Settings::cafe_payload().await?;
        let open_now = Hours::is_open_now().await?;

        Ok(props! {
            name => config.app.name.clone(),
            auth => serde_json::json!({ "user": staff }),
            cafe => cafe,
            open_now => open_now,
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            reverb => serde_json::json!({
                "key": reverb.key,
                "host": reverb.host,
                "port": reverb.port,
                "scheme": reverb.scheme,
            }),
        })
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
