use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::{Role, User};

#[middleware]
pub async fn require_role(auth: Auth<User>, request: Request, next: Next, required: Role) -> laravel::Result<Response> {
    let user = auth.user().await?;

    laravel::abort_unless(user.is_some_and(|user| user.active && user.role.allows(required)), 403)?;

    Ok(next.run(request).await)
}
