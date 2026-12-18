use laravel::model::model;
use serde_json::Value;

/// One key/value setting row. Values are JSON and read through `Settings`.
#[model]
pub struct Setting {
    pub id: u64,
    pub key: String,
    pub value: Value,
}
