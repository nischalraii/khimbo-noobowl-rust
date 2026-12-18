use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::InvalidInput;

use crate::models::User;
use crate::services::{CafeDetails, DayHours, OpeningHours, Settings};

#[laravel::input]
pub struct DayHoursInput {
    #[validate(required, regex(r"\A([01]\d|2[0-3]):[0-5]\d\z"))]
    open: String,
    #[validate(required, regex(r"\A([01]\d|2[0-3]):[0-5]\d\z"))]
    close: String,
    #[serde(default)]
    closed: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SettingsInput {
    #[validate(required, max_length(120))]
    cafe_name: String,
    #[validate(max_length(20), digits(9))]
    pan: Option<String>,
    #[validate(max_length(500))]
    address: Option<String>,
    #[validate(max_length(40))]
    phone: Option<String>,
    #[validate(email, max_length(255))]
    email: Option<String>,
    #[validate(max_length(255))]
    instagram: Option<String>,
    #[validate(max_length(255))]
    tiktok: Option<String>,
    #[validate(max_length(255))]
    facebook: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    logo: Option<UploadedFile>,
    #[validate(required, min_items(7), max_items(7))]
    hours: Vec<DayHoursInput>,
}

pub async fn show() -> laravel::Result<Page> {
    let cafe = Settings::cafe_payload().await?;
    let hours = Settings::opening_hours().await?;

    Ok(inertia::render(
        "Admin/Settings",
        props! {
            cafe => cafe,
            hours => hours,
        },
    ))
}

pub async fn update(staff: Authenticated<User>, Valid(input): Valid<SettingsInput>) -> laravel::Result<Redirect> {
    let mut errors = InvalidInput::new();

    for (index, day) in input.hours.iter().enumerate() {
        if let (Some(open), Some(close)) = (minutes(&day.open), minutes(&day.close))
            && close <= open
        {
            errors.add(
                format!("hours.{index}.close"),
                "Closing time must be after opening time.",
            );
        }
    }

    if !errors.is_empty() {
        return Err(errors.into());
    }

    let existing = Settings::cafe_details().await?;
    let logo_path = if let Some(logo) = input.logo {
        Some(logo.store("cafe").disk("public").await?)
    } else {
        existing.logo_path.clone()
    };

    let next_cafe = CafeDetails {
        name: input.cafe_name,
        logo_path: logo_path.clone(),
        pan: input.pan,
        address: input.address,
        phone: input.phone,
        email: input.email,
        instagram: input.instagram,
        tiktok: input.tiktok,
        facebook: input.facebook,
    };

    if Settings::update_cafe_details(&staff, next_cafe).await?.is_some()
        && let Some(old_logo) = existing.logo_path
        && Some(old_logo.as_str()) != logo_path.as_deref()
    {
        storage::disk("public")?.delete(&old_logo).await?;
    }

    let next_hours = OpeningHours {
        days: input
            .hours
            .into_iter()
            .map(|day| DayHours {
                open: day.open,
                close: day.close,
                closed: day.closed,
            })
            .collect(),
    };

    Settings::update_opening_hours(&staff, next_hours).await?;

    Ok(Redirect::to("/admin/settings"))
}

fn minutes(value: &str) -> Option<u16> {
    let (hours, minutes) = value.split_once(':')?;
    let hours: u16 = hours.parse().ok()?;
    let minutes: u16 = minutes.parse().ok()?;

    if hours > 23 || minutes > 59 {
        return None;
    }

    Some(hours * 60 + minutes)
}
