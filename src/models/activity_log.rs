use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;
use serde_json::Value;

use crate::models::User;

/// Append-only audit row. The application never updates or deletes these rows.
#[model]
pub struct ActivityLog {
    pub id: u64,
    pub user_id: u64,
    pub action: String,
    pub subject_type: Option<String>,
    pub subject_id: Option<u64>,
    #[default]
    pub details: Value,
    #[default]
    pub back_entered: bool,
    pub created_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}
