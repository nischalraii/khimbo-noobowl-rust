use laravel::time::{Dates, ZonedDateTime};

use super::settings::{DayHours, OpeningHours, Settings};

const TIMEZONE: &str = "Asia/Kathmandu";

/// Opening-hours checks. Settings are stored as local wall-clock times and
/// always judged in Asia/Kathmandu (UTC+05:45), never UTC.
pub struct Hours;

impl Hours {
    pub async fn is_open_now() -> laravel::Result<bool> {
        let hours = Settings::opening_hours().await?;
        Self::is_open_at(&hours, &laravel::now())
    }

    pub async fn today_hours() -> laravel::Result<Option<DayHours>> {
        let hours = Settings::opening_hours().await?;
        Self::today_hours_at(&hours, &laravel::now())
    }

    fn is_open_at(hours: &OpeningHours, at: &ZonedDateTime) -> laravel::Result<bool> {
        let local = at.in_tz(TIMEZONE)?;
        let Some(day) = Self::day_at(hours, &local)? else {
            return Ok(false);
        };

        let now =
            minutes(&local.format("%H:%M")).ok_or_else(|| laravel::Error::msg("Current time could not be read"))?;
        let open = minutes(&day.open).ok_or_else(|| laravel::Error::msg("Opening time setting is invalid"))?;
        let close = minutes(&day.close).ok_or_else(|| laravel::Error::msg("Closing time setting is invalid"))?;

        Ok(now >= open && now < close)
    }

    fn today_hours_at(hours: &OpeningHours, at: &ZonedDateTime) -> laravel::Result<Option<DayHours>> {
        let local = at.in_tz(TIMEZONE)?;
        Self::day_at(hours, &local)
    }

    fn day_at(hours: &OpeningHours, local: &ZonedDateTime) -> laravel::Result<Option<DayHours>> {
        let index = local.weekday().to_sunday_zero_offset() as usize;
        let day = hours
            .days
            .get(index)
            .ok_or_else(|| laravel::Error::msg("Opening hours must cover all seven days of the week"))?;

        if day.closed { Ok(None) } else { Ok(Some(day.clone())) }
    }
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
