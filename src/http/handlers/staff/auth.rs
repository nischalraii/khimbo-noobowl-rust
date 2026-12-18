use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[validate(required, max_length(255))]
    username: String,
    #[validate(required)]
    password: Password,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Staff/Login", props! {})
}

pub async fn login(auth: Auth<User>, input: ValidRequest<LoginInput>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("staff-login:{}|{}", input.username.to_lowercase(), input.request().ip());

    rate_limit::check(&key, limit).await??;

    let Some(user) = auth.validate(&input.username, &input.password).await? else {
        rate_limit::hit(&key, limit).await?;
        invalid!(username => "That username and password don't match.");
    };

    if !user.active {
        rate_limit::hit(&key, limit).await?;
        invalid!(username => "This account is disabled.");
    }

    auth.login(&user).await?;
    rate_limit::clear(&key).await?;

    Ok(Redirect::to(user.role.home_path()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/staff/login"))
}
