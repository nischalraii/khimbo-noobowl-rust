use laravel::config::app::Environment;
use laravel::inertia::{self, Page, props};

pub async fn show() -> laravel::Result<Page> {
    if !matches!(laravel::config().app.env, Environment::Local | Environment::Staging) {
        laravel::abort!(404);
    }

    Ok(inertia::render("Dev/Kit", props! {}))
}
