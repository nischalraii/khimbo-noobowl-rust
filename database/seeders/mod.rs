use laravel::db::seeder;
use laravel::model::{create, update};

use crate::config::services::SeedAdmin;
use crate::models::{Role, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let config = laravel::config();
    let admin = config.section::<SeedAdmin>();

    let username = admin
        .username
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| laravel::Error::msg("SEED_ADMIN_USERNAME is required to seed the admin"))?;

    let password = admin
        .password
        .as_deref()
        .filter(|value| !value.is_empty())
        .ok_or_else(|| laravel::Error::msg("SEED_ADMIN_PASSWORD is required to seed the admin"))?;

    if let Some(mut user) = User::first_where(User::username.eq(username)).await? {
        update!(user {
            name: "Owner",
            password,
            role: Role::Admin,
            active: true,
        })
        .await?;
    } else {
        create!(User {
            name: "Owner",
            username,
            password,
            role: Role::Admin,
            active: true,
        })
        .await?;
    }

    Ok(())
}
