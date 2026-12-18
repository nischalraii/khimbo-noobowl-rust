use laravel::config::session::Session;
use laravel::config::{self, Env};
use laravel::time::ToSpan;

/// Staff sessions expire after 12 hours. Everything else follows the environment.
#[config::section]
fn session(env: &Env) -> Session {
    Session {
        lifetime: 12.hours().into(),
        ..Session::from_env(env)
    }
}
