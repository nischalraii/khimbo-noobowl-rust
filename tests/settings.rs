use app::models::{ActivityLog, Role, User};
use app::services::{CafeDetails, DayHours, Hours, OpeningHours, Settings};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;
use serde_json::{Value, json};

fn at(value: &str) -> Timestamp {
    value.parse().expect("valid timestamp")
}

async fn admin(username: &str) -> laravel::Result<User> {
    create!(User::factory() {
        name: "Owner",
        username,
        password: "password",
        role: Role::Admin,
        active: true,
    })
    .await
}

async fn staff(username: &str, role: Role) -> laravel::Result<User> {
    create!(User::factory() {
        name: "Staff",
        username,
        password: "password",
        role,
        active: true,
    })
    .await
}

fn payload() -> Value {
    let mut days = vec![json!({ "open": "11:00", "close": "20:00", "closed": false }); 7];
    days[1] = json!({ "open": "10:00", "close": "21:00", "closed": false });
    days[2] = json!({ "open": "11:00", "close": "20:00", "closed": true });

    json!({
        "cafe_name": "Khimbo Noobowl Test Cafe",
        "pan": "123456789",
        "address": "Lakeside, Pokhara",
        "phone": "+977 9800000000",
        "email": "hello@khimbo.test",
        "instagram": "@khimbo",
        "tiktok": "@khimbo_",
        "facebook": "Khimbo Noobowl",
        "hours": days,
    })
}

fn form_fields(name: &str) -> Vec<(String, String)> {
    let mut fields = vec![
        ("cafe_name".to_owned(), name.to_owned()),
        ("pan".to_owned(), "123456789".to_owned()),
        ("email".to_owned(), "hello@khimbo.test".to_owned()),
    ];

    for index in 0..7 {
        fields.push((format!("hours[{index}][open]"), "11:00".to_owned()));
        fields.push((format!("hours[{index}][close]"), "20:00".to_owned()));
    }

    fields
}

#[laravel::test]
async fn hours_are_open_at_11_and_closed_at_20_sharp_in_kathmandu(app: Application) -> laravel::Result<()> {
    app.travel_to(at("2026-12-20T05:15:00Z")); // Sunday 11:00 in Kathmandu
    assert!(Hours::is_open_now().await?);

    let today = Hours::today_hours().await?.expect("Sunday is open");
    assert_eq!(today.open, "11:00");
    assert_eq!(today.close, "20:00");
    assert!(!today.closed);

    app.travel_to(at("2026-12-20T14:15:00Z")); // Sunday 20:00 sharp in Kathmandu
    assert!(!Hours::is_open_now().await?);

    Ok(())
}

#[laravel::test]
async fn hours_handle_the_kathmandu_offset(app: Application) -> laravel::Result<()> {
    app.travel_to(at("2026-12-20T05:14:00Z")); // 10:59 in Kathmandu
    assert!(!Hours::is_open_now().await?);

    app.travel_to(at("2026-12-20T05:45:00Z")); // 11:30 in Kathmandu
    assert!(Hours::is_open_now().await?);

    app.travel_to(at("2026-12-20T16:00:00Z")); // 21:45 in Kathmandu, though 16:00 UTC
    assert!(!Hours::is_open_now().await?);

    Ok(())
}

#[laravel::test]
async fn a_closed_day_stays_closed_all_day(app: Application) -> laravel::Result<()> {
    let owner = admin("hours-closed-day").await?;
    let mut hours = OpeningHours::default();
    hours.days[0].closed = true;

    Settings::update_opening_hours(&owner, hours).await?;

    app.travel_to(at("2026-12-20T06:15:00Z")); // Sunday 12:00 in Kathmandu
    assert!(!Hours::is_open_now().await?);
    assert!(Hours::today_hours().await?.is_none());

    app.travel_to(at("2026-12-21T06:15:00Z")); // Monday 12:00 in Kathmandu
    assert!(Hours::is_open_now().await?);
    assert!(Hours::today_hours().await?.is_some());

    Ok(())
}

#[laravel::test]
async fn owner_edits_cafe_details_and_hours_and_the_change_is_logged(app: Application) -> laravel::Result<()> {
    let owner = admin("settings-owner").await?;

    app.post("/admin/settings")
        .acting_as(&owner)
        .json(payload())
        .await
        .assert_redirect_to("/admin/settings");

    let cafe = Settings::cafe_details().await?;
    assert_eq!(cafe.name, "Khimbo Noobowl Test Cafe");
    assert_eq!(cafe.pan.as_deref(), Some("123456789"));
    assert_eq!(cafe.address.as_deref(), Some("Lakeside, Pokhara"));
    assert_eq!(cafe.phone.as_deref(), Some("+977 9800000000"));
    assert_eq!(cafe.email.as_deref(), Some("hello@khimbo.test"));
    assert_eq!(cafe.instagram.as_deref(), Some("@khimbo"));
    assert_eq!(cafe.tiktok.as_deref(), Some("@khimbo_"));
    assert_eq!(cafe.facebook.as_deref(), Some("Khimbo Noobowl"));
    assert_eq!(cafe.logo_path, None);

    let hours = Settings::opening_hours().await?;
    assert_eq!(hours.days.len(), 7);
    assert_eq!(
        hours.days[1],
        DayHours {
            open: "10:00".to_owned(),
            close: "21:00".to_owned(),
            closed: false,
        }
    );
    assert!(hours.days[2].closed);

    let logs = ActivityLog::query().get().await?;
    assert_eq!(logs.len(), 2);

    for log in &logs {
        assert_eq!(log.user_id, owner.id);
        assert_eq!(log.action, "settings.updated");
        assert_eq!(log.subject_type.as_deref(), Some("setting"));
        assert!(log.subject_id.is_some());
    }

    let cafe_log = logs
        .iter()
        .find(|log| log.details["key"] == "cafe_details")
        .expect("cafe details change was logged");
    assert_eq!(cafe_log.details["changes"]["name"]["to"], "Khimbo Noobowl Test Cafe");

    let hours_log = logs
        .iter()
        .find(|log| log.details["key"] == "opening_hours")
        .expect("opening hours change was logged");
    assert!(hours_log.details["changes"]["days"].is_object());

    Ok(())
}

#[laravel::test]
async fn invalid_settings_are_rejected(app: Application) -> laravel::Result<()> {
    let owner = admin("settings-invalid").await?;
    let mut invalid = payload();
    invalid["email"] = json!("not-an-email");
    invalid["pan"] = json!("123");

    app.post("/admin/settings")
        .acting_as(&owner)
        .json(invalid)
        .await
        .assert_invalid(&["email", "pan"]);

    assert!(ActivityLog::query().get().await?.is_empty());
    assert!(Settings::get::<Value>("cafe_details").await?.is_none());
    assert!(Settings::get::<Value>("opening_hours").await?.is_none());

    Ok(())
}

#[laravel::test]
async fn opening_hours_must_close_after_they_open(app: Application) -> laravel::Result<()> {
    let owner = admin("settings-hours-order").await?;
    let mut invalid = payload();
    invalid["hours"][0]["open"] = json!("12:00");
    invalid["hours"][0]["close"] = json!("11:00");

    app.post("/admin/settings")
        .acting_as(&owner)
        .json(invalid)
        .await
        .assert_invalid(&["hours.0.close"]);

    assert!(ActivityLog::query().get().await?.is_empty());
    assert!(Settings::get::<Value>("opening_hours").await?.is_none());

    Ok(())
}

#[laravel::test]
async fn the_owner_can_upload_a_logo(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;
    let owner = admin("settings-logo").await?;

    app.post("/admin/settings")
        .acting_as(&owner)
        .attach("logo", Attachment::fake_image("logo.png", 64, 64))
        .form(form_fields("Logo Cafe"))
        .await
        .assert_redirect_to("/admin/settings");

    let cafe = Settings::cafe_details().await?;
    assert_eq!(cafe.name, "Logo Cafe");

    let old_path = cafe.logo_path.expect("logo path was saved");
    disk.assert_exists(&old_path).await;

    app.post("/admin/settings")
        .acting_as(&owner)
        .attach("logo", Attachment::fake_image("new-logo.png", 64, 64))
        .form(form_fields("Logo Cafe"))
        .await
        .assert_redirect_to("/admin/settings");

    let cafe = Settings::cafe_details().await?;
    let new_path = cafe.logo_path.expect("replacement logo path was saved");
    assert_ne!(new_path, old_path);
    disk.assert_exists(&new_path).await;
    disk.assert_missing(&old_path).await;

    let logs = ActivityLog::query().get().await?;
    assert_eq!(logs.len(), 2);

    Ok(())
}

#[laravel::test]
async fn settings_requires_the_admin_role(app: Application) -> laravel::Result<()> {
    let owner = admin("settings-role-admin").await?;
    let front = staff("settings-role-front", Role::Front).await?;
    let kitchen = staff("settings-role-kitchen", Role::Kitchen).await?;

    app.get("/admin/settings")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Settings");

    app.get("/admin/settings").acting_as(&front).await.assert_forbidden();
    app.get("/admin/settings").acting_as(&kitchen).await.assert_forbidden();
    app.post("/admin/settings")
        .acting_as(&front)
        .json(payload())
        .await
        .assert_forbidden();

    app.get("/admin/settings").await.assert_redirect_to("/staff/login");

    Ok(())
}

#[laravel::test]
async fn shared_props_include_cafe_details_and_open_state(app: Application) -> laravel::Result<()> {
    let owner = admin("settings-shared").await?;

    let mut cafe = CafeDetails::defaults();
    cafe.name = "Shared Cafe".to_owned();
    cafe.email = Some("shared@khimbo.test".to_owned());
    Settings::update_cafe_details(&owner, cafe).await?;

    let mut hours = OpeningHours::default();
    hours.days[0].closed = true;
    Settings::update_opening_hours(&owner, hours).await?;

    app.travel_to(at("2026-12-20T06:15:00Z")); // Sunday 12:00 in Kathmandu
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Welcome")
        .equals("cafe.name", "Shared Cafe")
        .equals("cafe.email", "shared@khimbo.test")
        .equals("cafe.logoUrl", json!(null))
        .equals("open_now", false);

    app.travel_to(at("2026-12-21T06:15:00Z")); // Monday 12:00 in Kathmandu
    app.get("/admin")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Home")
        .equals("cafe.name", "Shared Cafe")
        .equals("open_now", true);

    Ok(())
}
