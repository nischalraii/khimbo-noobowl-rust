use laravel::broadcast::Channels;
use laravel::config::app::Environment;

fn dev_only() -> bool {
    matches!(laravel::config().app.env, Environment::Local | Environment::Staging)
}

pub fn routes(channel: &mut Channels) {
    channel.private("example-channel", async || dev_only());
    channel.private("dev.test", async || dev_only());
}
