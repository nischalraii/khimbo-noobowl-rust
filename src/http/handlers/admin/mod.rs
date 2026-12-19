pub mod dish;
pub mod menu;
pub mod settings;

use laravel::inertia::{self, Page, props};

pub async fn show() -> Page {
    inertia::render("Admin/Home", props! {})
}
