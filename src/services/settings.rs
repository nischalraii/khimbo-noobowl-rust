use std::collections::BTreeSet;

use laravel::model::{create, update};
use laravel::storage;
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};

use crate::models::{Setting, User};
use crate::services::ActivityLog;

/// Reads and writes the app's key/value settings. Writes go through
/// `ActivityLog::record` and only rows whose value changed are logged.
pub struct Settings;

const CAFE_DETAILS_KEY: &str = "cafe_details";
const OPENING_HOURS_KEY: &str = "opening_hours";

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CafeDetails {
    pub name: String,
    #[serde(default)]
    pub logo_path: Option<String>,
    #[serde(default)]
    pub pan: Option<String>,
    #[serde(default)]
    pub address: Option<String>,
    #[serde(default)]
    pub phone: Option<String>,
    #[serde(default)]
    pub email: Option<String>,
    #[serde(default)]
    pub instagram: Option<String>,
    #[serde(default)]
    pub tiktok: Option<String>,
    #[serde(default)]
    pub facebook: Option<String>,
}

impl CafeDetails {
    pub fn defaults() -> Self {
        Self {
            name: laravel::config().app.name.clone(),
            logo_path: None,
            pan: None,
            address: None,
            phone: None,
            email: None,
            instagram: None,
            tiktok: None,
            facebook: None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct DayHours {
    pub open: String,
    pub close: String,
    #[serde(default)]
    pub closed: bool,
}

impl Default for DayHours {
    fn default() -> Self {
        Self {
            open: "11:00".to_owned(),
            close: "20:00".to_owned(),
            closed: false,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct OpeningHours {
    pub days: Vec<DayHours>,
}

impl Default for OpeningHours {
    fn default() -> Self {
        Self {
            days: vec![DayHours::default(); 7],
        }
    }
}

impl Settings {
    /// Typed accessor for any setting key. Returns `None` when the key has not
    /// been saved yet, so callers can apply their own default.
    pub async fn get<T: DeserializeOwned>(key: &str) -> laravel::Result<Option<T>> {
        let Some(row) = Setting::first_where(Setting::key.eq(key)).await? else {
            return Ok(None);
        };

        serde_json::from_value(row.value)
            .map(Some)
            .map_err(|error| laravel::Error::msg(format!("Invalid setting `{key}`: {error}")))
    }

    pub async fn cafe_details() -> laravel::Result<CafeDetails> {
        Ok(Self::get(CAFE_DETAILS_KEY).await?.unwrap_or_else(CafeDetails::defaults))
    }

    pub async fn opening_hours() -> laravel::Result<OpeningHours> {
        Ok(Self::get(OPENING_HOURS_KEY).await?.unwrap_or_default())
    }

    /// Saves changed cafe details and records one audit row per changed setting.
    pub async fn update_cafe_details(staff: &User, next: CafeDetails) -> laravel::Result<Option<Setting>> {
        let old = Self::to_json(&Self::cafe_details().await?)?;
        let new = Self::to_json(&next)?;

        Self::save_and_log(staff, CAFE_DETAILS_KEY, old, new).await
    }

    /// Saves changed opening hours and records one audit row per changed setting.
    pub async fn update_opening_hours(staff: &User, next: OpeningHours) -> laravel::Result<Option<Setting>> {
        let old = Self::to_json(&Self::opening_hours().await?)?;
        let new = Self::to_json(&next)?;

        Self::save_and_log(staff, OPENING_HOURS_KEY, old, new).await
    }

    /// Cafe details shaped for the browser, including the public logo URL.
    pub async fn cafe_payload() -> laravel::Result<Value> {
        let cafe = Self::cafe_details().await?;
        let logo_url = match &cafe.logo_path {
            Some(path) => Some(storage::disk("public")?.url(path).await?),
            None => None,
        };

        Ok(json!({
            "name": cafe.name,
            "logoUrl": logo_url,
            "pan": cafe.pan,
            "address": cafe.address,
            "phone": cafe.phone,
            "email": cafe.email,
            "instagram": cafe.instagram,
            "tiktok": cafe.tiktok,
            "facebook": cafe.facebook,
        }))
    }

    async fn save_and_log(staff: &User, key: &str, old: Value, new: Value) -> laravel::Result<Option<Setting>> {
        if old == new {
            return Ok(None);
        }

        let changes = changed_fields(&old, &new);
        let row = match Setting::first_where(Setting::key.eq(key)).await? {
            Some(mut row) => {
                update!(row { value: new }).await?;
                row
            }
            None => create!(Setting { key, value: new }).await?,
        };

        ActivityLog::record(
            staff,
            "settings.updated",
            Some(("setting", row.id)),
            json!({ "key": key, "changes": changes }),
        )
        .await?;

        Ok(Some(row))
    }

    fn to_json<T: Serialize>(value: &T) -> laravel::Result<Value> {
        serde_json::to_value(value).map_err(|error| laravel::Error::msg(error.to_string()))
    }
}

fn changed_fields(old: &Value, new: &Value) -> Value {
    let mut changes = Map::new();

    if let (Value::Object(old_fields), Value::Object(new_fields)) = (old, new) {
        let keys: BTreeSet<&String> = old_fields.keys().chain(new_fields.keys()).collect();

        for key in keys {
            let before = old_fields.get(key).cloned().unwrap_or(Value::Null);
            let after = new_fields.get(key).cloned().unwrap_or(Value::Null);

            if before != after {
                changes.insert(key.clone(), json!({ "from": before, "to": after }));
            }
        }
    } else if old != new {
        changes.insert("value".to_owned(), json!({ "from": old, "to": new }));
    }

    Value::Object(changes)
}
