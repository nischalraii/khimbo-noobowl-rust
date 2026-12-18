use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::config::services::ReverbPublic;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let config = laravel::config();
        let reverb = config.section::<ReverbPublic>();

        Ok(props! {
            name => config.app.name.clone(),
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
