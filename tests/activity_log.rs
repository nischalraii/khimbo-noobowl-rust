use app::models::{ActivityLog as ActivityLogRow, Role, User};
use app::services::ActivityLog;
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn activity_log_record_writes_the_right_user_and_details(_app: Application) -> laravel::Result<()> {
    let staff = create!(User::factory() {
        name: "Sita Rai",
        username: "sita",
        password: "password",
        role: Role::Admin,
        active: true,
    })
    .await?;

    let recorded = ActivityLog::record(
        &staff,
        "settings.updated",
        Some(("setting", 7)),
        json!({ "key": "cafe_name", "to": "Khimbo Noobowl" }),
    )
    .await?;

    let stored = ActivityLogRow::find_or_fail(recorded.id).await?;

    assert_eq!(stored.user_id, staff.id);
    assert_eq!(stored.action, "settings.updated");
    assert_eq!(stored.subject_type.as_deref(), Some("setting"));
    assert_eq!(stored.subject_id, Some(7));
    assert_eq!(stored.details, json!({ "key": "cafe_name", "to": "Khimbo Noobowl" }));
    assert!(!stored.back_entered);
    assert_eq!(stored.created_at, recorded.created_at);

    Ok(())
}
