use app::models::{Role, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::ToSpan;

async fn staff_user(username: &str, role: Role, active: bool) -> laravel::Result<User> {
    create!(User::factory() {
        name: "Test Staff",
        username,
        password: "password",
        role,
        active,
    })
    .await
}

#[laravel::test]
async fn each_role_lands_on_its_own_home_after_login(app: Application) -> laravel::Result<()> {
    let cases = [
        ("admin-login", Role::Admin, "/admin"),
        ("front-login", Role::Front, "/staff/live"),
        ("kitchen-login", Role::Kitchen, "/kitchen"),
    ];

    for (username, role, home) in cases {
        let user = staff_user(username, role, true).await?;

        app.post("/staff/login")
            .from("/staff/login")
            .form([("username", user.username.as_str()), ("password", "password")])
            .await
            .assert_redirect_to(home)
            .assert_authenticated_as(&user);
    }

    Ok(())
}

#[laravel::test]
async fn wrong_password_and_unknown_user_give_the_same_error(app: Application) -> laravel::Result<()> {
    let user = staff_user("known-user", Role::Front, true).await?;

    app.post("/staff/login")
        .from("/staff/login")
        .form([("username", user.username.as_str()), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["username"])
        .assert_invalid_messages(&[("username", "That username and password don't match.")])
        .assert_guest();

    app.post("/staff/login")
        .from("/staff/login")
        .form([("username", "missing-user"), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["username"])
        .assert_invalid_messages(&[("username", "That username and password don't match.")])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn a_disabled_user_cannot_sign_in(app: Application) -> laravel::Result<()> {
    let user = staff_user("disabled-user", Role::Front, false).await?;

    app.post("/staff/login")
        .from("/staff/login")
        .form([("username", user.username.as_str()), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["username"])
        .assert_invalid_messages(&[("username", "This account is disabled.")])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn login_is_throttled_after_five_attempts(app: Application) -> laravel::Result<()> {
    let user = staff_user("throttled-user", Role::Admin, true).await?;

    for _ in 0..5 {
        app.post("/staff/login")
            .from("/staff/login")
            .form([("username", user.username.as_str()), ("password", "wrong-password")])
            .await
            .assert_redirect_back_with_errors(&["username"])
            .assert_guest();
    }

    app.post("/staff/login")
        .from("/staff/login")
        .form([("username", user.username.as_str()), ("password", "wrong-password")])
        .await
        .assert_too_many_requests();

    Ok(())
}

#[laravel::test]
async fn a_signed_in_user_can_log_out(app: Application) -> laravel::Result<()> {
    let user = staff_user("logout-user", Role::Admin, true).await?;

    app.post("/staff/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/staff/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn each_role_is_allowed_or_forbidden_on_the_staff_areas(app: Application) -> laravel::Result<()> {
    let admin = staff_user("area-admin", Role::Admin, true).await?;
    let front = staff_user("area-front", Role::Front, true).await?;
    let kitchen = staff_user("area-kitchen", Role::Kitchen, true).await?;

    for path in ["/admin", "/staff/live", "/kitchen"] {
        app.get(path).acting_as(&admin).await.assert_ok();
    }

    app.get("/staff/live").acting_as(&front).await.assert_ok();
    app.get("/kitchen").acting_as(&front).await.assert_ok();
    app.get("/admin").acting_as(&front).await.assert_forbidden();

    app.get("/kitchen").acting_as(&kitchen).await.assert_ok();
    app.get("/staff/live").acting_as(&kitchen).await.assert_forbidden();
    app.get("/admin").acting_as(&kitchen).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_to_staff_login(app: Application) {
    for path in ["/admin", "/staff/live", "/kitchen"] {
        app.get(path).await.assert_redirect_to("/staff/login");
    }
}

fn app_with_seed_admin() -> Application {
    app::testing::configure()
        .with_env("SEED_ADMIN_USERNAME", "seed-owner")
        .with_env("SEED_ADMIN_PASSWORD", "seed-password")
        .create()
}

#[laravel::test(app = app_with_seed_admin)]
async fn the_default_seeder_creates_the_admin_from_the_environment(_app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;

    let user = User::first_where(User::username.eq("seed-owner"))
        .await?
        .expect("seeded admin exists");

    assert_eq!(user.name, "Owner");
    assert_eq!(user.role, Role::Admin);
    assert!(user.active);

    Ok(())
}

#[laravel::test]
async fn staff_sessions_expire_after_twelve_hours(app: Application) {
    assert_eq!(app.config().session.lifetime, 12.hours());
}

#[laravel::test]
async fn inertia_shares_the_signed_in_staff_name_and_role(app: Application) -> laravel::Result<()> {
    let admin = staff_user("shared-admin", Role::Admin, true).await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Home")
        .equals("auth.user.name", "Test Staff")
        .equals("auth.user.role", "admin");

    app.get("/staff/login")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("auth.user", json!(null));

    Ok(())
}
