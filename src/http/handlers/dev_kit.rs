use laravel::config::app::Environment;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::events::TestBroadcast;

fn dev_only() -> bool {
    matches!(laravel::config().app.env, Environment::Local | Environment::Staging)
}

pub async fn show() -> laravel::Result<Page> {
    if !dev_only() {
        laravel::abort!(404);
    }

    Ok(inertia::render("Dev/Kit", props! {}))
}

/// Fires the smoke-test event for the /dev/kit broadcast button.
pub async fn broadcast() -> laravel::Result<Redirect> {
    if !dev_only() {
        laravel::abort!(404);
    }

    TestBroadcast {
        message: "Reverb smoke test from /dev/kit".into(),
    }
    .dispatch()
    .await?;

    Ok(Redirect::back())
}
