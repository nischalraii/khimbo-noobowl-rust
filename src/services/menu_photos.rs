use std::io::Cursor;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

use image::codecs::webp::WebPEncoder;
use image::{ExtendedColorType, ImageEncoder};
use laravel::http::UploadedFile;
use laravel::storage;

/// Longest side, in pixels, of a stored dish or variant photo.
const MAX_EDGE: u32 = 1200;

static UPLOAD_SEQUENCE: AtomicU64 = AtomicU64::new(0);

/// Turns an uploaded image into a resized, compressed WebP on the public disk.
/// Only the processed WebP is stored; the original upload is never made public.
pub async fn store_webp(upload: UploadedFile) -> laravel::Result<String> {
    let bytes = upload.bytes().await?;
    let image =
        image::load_from_memory(&bytes).map_err(|error| laravel::Error::msg(format!("Unreadable image: {error}")))?;

    let resized = if image.width() > MAX_EDGE || image.height() > MAX_EDGE {
        image.resize(MAX_EDGE, MAX_EDGE, image::imageops::FilterType::Lanczos3)
    } else {
        image
    };
    let rgba = resized.to_rgba8();
    let mut output = Cursor::new(Vec::new());
    WebPEncoder::new_lossless(&mut output)
        .write_image(rgba.as_raw(), rgba.width(), rgba.height(), ExtendedColorType::Rgba8)
        .map_err(|error| laravel::Error::msg(format!("Could not encode WebP: {error}")))?;

    let path = format!("dishes/{}.webp", unique_name());
    storage::disk("public")?.put(&path, output.into_inner()).await?;

    Ok(path)
}

/// Removes old photo files from the public disk. Missing files are ignored.
pub async fn delete_paths(paths: &[String]) -> laravel::Result<()> {
    if paths.is_empty() {
        return Ok(());
    }

    let disk = storage::disk("public")?;

    for path in paths {
        disk.delete(path).await?;
    }

    Ok(())
}

fn unique_name() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let sequence = UPLOAD_SEQUENCE.fetch_add(1, Ordering::Relaxed);

    format!("{nanos}-{}-{sequence}", std::process::id())
}
