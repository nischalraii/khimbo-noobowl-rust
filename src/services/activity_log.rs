use laravel::model::create;
use serde_json::Value;

use crate::models::{ActivityLog as ActivityLogRow, User};

/// Records one staff action in the append-only audit log.
pub struct ActivityLog;

impl ActivityLog {
    /// Writes a log row for `staff`. `subject` is an optional `(type, id)` pair;
    /// pass `None` for actions without a single row, such as settings changes.
    pub async fn record(
        staff: &User,
        action: &str,
        subject: Option<(&str, u64)>,
        details: Value,
    ) -> laravel::Result<ActivityLogRow> {
        let subject_type = subject.map(|(kind, _)| kind.to_owned());
        let subject_id = subject.map(|(_, id)| id);

        create!(ActivityLogRow {
            user: staff,
            action,
            subject_type,
            subject_id,
            details,
            back_entered: false,
            created_at: laravel::now(),
        })
        .await
    }
}
