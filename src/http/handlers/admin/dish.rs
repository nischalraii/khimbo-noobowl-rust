use std::collections::BTreeSet;

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::{InvalidInput, Valid};
use serde_json::Value;

use crate::models::{Category, Dish, User};
use crate::services::{AddonDraft, DishDraft, Menu, VariantDraft, menu_photos};

const ALLOWED_TAGS: [&str; 4] = ["veg", "non-veg", "new", "bestseller"];

#[laravel::input]
pub struct VariantInput {
    #[serde(default)]
    id: Option<u64>,
    #[validate(required, max_length(80))]
    name: String,
    #[validate(min_value(1))]
    price: i64,
    #[validate(max_length(500))]
    description: Option<String>,
    #[validate(image, max_kilobytes(5120))]
    photo: Option<UploadedFile>,
    #[serde(default)]
    remove_photo: bool,
    #[serde(default)]
    sold_out: bool,
}

#[laravel::input]
pub struct AddonInput {
    #[serde(default)]
    id: Option<u64>,
    #[validate(required, max_length(80))]
    name: String,
    #[validate(min_value(1))]
    price: i64,
    #[serde(default)]
    offered: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct DishInput {
    #[validate(required, max_length(120))]
    name: String,
    category_id: u64,
    base_price: Option<i64>,
    #[validate(max_length(500))]
    description: Option<String>,
    #[validate(image, max_kilobytes(5120))]
    photo: Option<UploadedFile>,
    #[serde(default)]
    remove_photo: bool,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    sold_out: bool,
    #[serde(default)]
    hidden: bool,
    #[serde(default)]
    per_variant_photo: bool,
    #[serde(default)]
    per_variant_description: bool,
    #[serde(default)]
    variants: Option<Vec<VariantInput>>,
    #[serde(default)]
    addons: Option<Vec<AddonInput>>,
}

pub async fn create_show() -> laravel::Result<Page> {
    let (categories, addons, _) = Menu::dish_editor_payload(None).await?;
    let dish: Option<Value> = None;

    Ok(inertia::render(
        "Admin/DishEditor",
        props! {
            categories => categories,
            addons => addons,
            dish => dish,
        },
    ))
}

pub async fn show(dish: Dish) -> laravel::Result<Page> {
    let dish_id = dish.id;
    let (categories, addons, dish_row) = Menu::dish_editor_payload(Some(dish_id)).await?;

    Ok(inertia::render(
        "Admin/DishEditor",
        props! {
            categories => categories,
            addons => addons,
            dish => dish_row,
        },
    ))
}

pub async fn store(staff: Authenticated<User>, Valid(input): Valid<DishInput>) -> laravel::Result<Redirect> {
    validate_dish_input(&input, None).await?;
    let draft = build_draft(input, "photo").await?;
    let dish = Menu::save_dish(&staff, None, draft).await?;

    Ok(Redirect::to(format!("/admin/menu/{}", dish.id)))
}

pub async fn update(
    dish: Dish,
    staff: Authenticated<User>,
    Valid(input): Valid<DishInput>,
) -> laravel::Result<Redirect> {
    validate_dish_input(&input, Some(&dish)).await?;
    let dish_id = dish.id;
    let draft = build_draft(input, "photo").await?;
    Menu::save_dish(&staff, Some(dish), draft).await?;

    Ok(Redirect::to(format!("/admin/menu/{dish_id}")))
}

async fn validate_dish_input(input: &DishInput, existing: Option<&Dish>) -> laravel::Result<()> {
    let mut errors = InvalidInput::new();

    if input.name.trim().is_empty() {
        errors.add("name", "Dish name is required.");
    }

    if Category::first_where(Category::id.eq(input.category_id))
        .await?
        .is_none()
    {
        errors.add("category_id", "Choose a category.");
    }

    if let Some(variant_items) = input.variants.as_deref() {
        if variant_items.is_empty() {
            if input.base_price.is_some_and(|price| price <= 0) || (input.base_price.is_none() && existing.is_none()) {
                errors.add("base_price", "Enter a price greater than 0.");
            }
        } else {
            let mut names: BTreeSet<String> = BTreeSet::new();
            let mut ids: BTreeSet<u64> = BTreeSet::new();
            let existing_ids: BTreeSet<u64> = match existing {
                Some(dish) => dish
                    .ordered_variants()
                    .get()
                    .await?
                    .into_iter()
                    .map(|variant| variant.id)
                    .collect(),
                None => BTreeSet::new(),
            };

            for (index, variant) in variant_items.iter().enumerate() {
                let name = variant.name.trim().to_lowercase();
                if name.is_empty() {
                    errors.add(format!("variants.{index}.name"), "Option name is required.");
                } else if !names.insert(name) {
                    errors.add(format!("variants.{index}.name"), "Option names must be unique.");
                }

                if variant.price <= 0 {
                    errors.add(format!("variants.{index}.price"), "Enter a price greater than 0.");
                }

                if let Some(id) = variant.id {
                    if !ids.insert(id) {
                        errors.add(format!("variants.{index}.id"), "This option is listed twice.");
                    } else if !existing_ids.contains(&id) {
                        errors.add(
                            format!("variants.{index}.id"),
                            "That option does not belong to this dish.",
                        );
                    }
                }
            }
        }
    } else {
        if input.base_price.is_some_and(|price| price <= 0) || (input.base_price.is_none() && existing.is_none()) {
            errors.add("base_price", "Enter a price greater than 0.");
        }
    }

    let mut seen_tags: BTreeSet<&str> = BTreeSet::new();
    for tag in &input.tags {
        if !ALLOWED_TAGS.contains(&tag.as_str()) {
            errors.add("tags", "Choose only Veg, Non-veg, New or Bestseller.");
            break;
        }
        seen_tags.insert(tag.as_str());
    }
    if seen_tags.contains("veg") && seen_tags.contains("non-veg") {
        errors.add("tags", "Choose either Veg or Non-veg, not both.");
    }

    if let Some(addons) = input.addons.as_deref() {
        let mut ids: BTreeSet<u64> = BTreeSet::new();
        for (index, addon) in addons.iter().enumerate() {
            if addon.name.trim().is_empty() {
                errors.add(format!("addons.{index}.name"), "Add-on name is required.");
            }
            if addon.price <= 0 {
                errors.add(format!("addons.{index}.price"), "Enter a price greater than 0.");
            }
            if let Some(id) = addon.id
                && !ids.insert(id)
            {
                errors.add(format!("addons.{index}.id"), "This add-on is listed twice.");
            }
        }
    }

    if !errors.is_empty() {
        return Err(errors.into());
    }

    Ok(())
}

async fn build_draft(input: DishInput, photo_field: &str) -> laravel::Result<DishDraft> {
    let DishInput {
        name,
        category_id,
        base_price,
        description,
        photo,
        remove_photo,
        tags,
        sold_out,
        hidden,
        per_variant_photo,
        per_variant_description,
        variants,
        addons,
    } = input;

    let photo_path = store_photo(photo, photo_field).await?;

    let variant_drafts = match variants {
        Some(variants) => {
            let mut drafts = Vec::with_capacity(variants.len());
            for (index, variant) in variants.into_iter().enumerate() {
                let VariantInput {
                    id,
                    name,
                    price,
                    description,
                    photo,
                    remove_photo,
                    sold_out,
                } = variant;
                let field = format!("variants.{index}.photo");
                let variant_photo = store_photo(photo, &field).await?;
                drafts.push(VariantDraft {
                    id,
                    name: name.trim().to_owned(),
                    price,
                    description: clean_text(description),
                    photo: variant_photo,
                    remove_photo,
                    sold_out,
                });
            }
            Some(drafts)
        }
        None => None,
    };

    let addon_drafts = addons.map(|addons| {
        addons
            .into_iter()
            .map(|addon| AddonDraft {
                id: addon.id,
                name: addon.name.trim().to_owned(),
                price: addon.price,
                offered: addon.offered,
            })
            .collect()
    });

    let mut deduped_tags: Vec<String> = Vec::new();
    for tag in tags {
        if !deduped_tags.contains(&tag) {
            deduped_tags.push(tag);
        }
    }

    Ok(DishDraft {
        name: name.trim().to_owned(),
        category_id,
        base_price,
        description: clean_text(description),
        photo: photo_path,
        remove_photo,
        tags: deduped_tags,
        sold_out,
        hidden,
        per_variant_photo,
        per_variant_description,
        variants: variant_drafts,
        addons: addon_drafts,
    })
}

async fn store_photo(file: Option<UploadedFile>, field: &str) -> laravel::Result<Option<String>> {
    match file {
        Some(file) => match menu_photos::store_webp(file).await {
            Ok(path) => Ok(Some(path)),
            Err(_) => {
                let mut errors = InvalidInput::new();
                errors.add(field, "That file could not be read as an image.");
                Err(errors.into())
            }
        },
        None => Ok(None),
    }
}

fn clean_text(value: Option<String>) -> Option<String> {
    value.and_then(|text| {
        let trimmed = text.trim().to_owned();
        if trimmed.is_empty() { None } else { Some(trimmed) }
    })
}
