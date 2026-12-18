use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::User;

pub async fn show(user: Authenticated<User>) -> Page {
    inertia::render(
        "Kitchen/Home",
        props! {
            user => &*user,
            roleLabel => user.role.label(),
        },
    )
}
