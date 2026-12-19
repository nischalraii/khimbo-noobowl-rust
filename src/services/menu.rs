use std::collections::{BTreeSet, HashMap};

use laravel::model::update;
use laravel::storage;
use serde_json::{Value, json};

use crate::models::{Addon, Category, Dish, DishAddon, DishVariant, User};
use crate::services::{ActivityLog, menu_photos};

/// Menu reads and writes shared by the admin lists and the public menu.
pub struct Menu;

pub struct PublicCategory {
    pub category: Category,
    pub dishes: Vec<Dish>,
}

pub struct VariantDraft {
    pub id: Option<u64>,
    pub name: String,
    pub price: i64,
    pub description: Option<String>,
    pub photo: Option<String>,
    pub remove_photo: bool,
    pub sold_out: bool,
}

pub struct AddonDraft {
    pub id: Option<u64>,
    pub name: String,
    pub price: i64,
    pub offered: bool,
}

pub struct DishDraft {
    pub name: String,
    pub category_id: u64,
    pub base_price: Option<i64>,
    pub description: Option<String>,
    pub photo: Option<String>,
    pub remove_photo: bool,
    pub tags: Vec<String>,
    pub sold_out: bool,
    pub hidden: bool,
    pub per_variant_photo: bool,
    pub per_variant_description: bool,
    pub variants: Option<Vec<VariantDraft>>,
    pub addons: Option<Vec<AddonDraft>>,
}

impl Menu {
    /// All categories in menu display order, including hidden ones.
    pub async fn all_categories() -> laravel::Result<Vec<Category>> {
        Category::ordered().get().await
    }

    /// Categories shaped for the A4 categories page.
    pub async fn categories_admin_payload() -> laravel::Result<Vec<Value>> {
        let categories = Self::all_categories().await?;
        let dishes = Dish::query().get().await?;
        let mut rows = Vec::with_capacity(categories.len());

        for category in categories {
            let dish_count = dishes.iter().filter(|dish| dish.category_id == category.id).count();

            rows.push(json!({
                "id": category.id,
                "name": category.name,
                "position": category.position,
                "hidden": category.hidden,
                "dishCount": dish_count,
            }));
        }

        Ok(rows)
    }

    /// Categories and dishes shaped for the A2 dish list.
    pub async fn dishes_admin_payload() -> laravel::Result<(Vec<Value>, Vec<Value>)> {
        let categories = Self::all_categories().await?;
        let dishes = Dish::query()
            .order_by(Dish::category_id)
            .order_by(Dish::position)
            .order_by(Dish::id)
            .get()
            .await?;
        let variants = DishVariant::query()
            .order_by(DishVariant::position)
            .order_by(DishVariant::id)
            .get()
            .await?;
        let dish_addons = DishAddon::query().get().await?;

        let category_rows = categories
            .iter()
            .map(|category| {
                json!({
                    "id": category.id,
                    "name": category.name,
                    "position": category.position,
                    "hidden": category.hidden,
                })
            })
            .collect();

        let dish_rows = dishes
            .iter()
            .map(|dish| {
                let dish_variants: Vec<&DishVariant> =
                    variants.iter().filter(|variant| variant.dish_id == dish.id).collect();
                let sold_out_variants: Vec<&str> = dish_variants
                    .iter()
                    .filter(|variant| variant.sold_out)
                    .map(|variant| variant.name.as_str())
                    .collect();
                let addon_count = dish_addons.iter().filter(|link| link.dish_id == dish.id).count();

                let (price_min, price_max) = if dish_variants.is_empty() {
                    (dish.base_price, dish.base_price)
                } else {
                    let min = dish_variants
                        .iter()
                        .map(|variant| variant.price)
                        .min()
                        .unwrap_or(dish.base_price);
                    let max = dish_variants
                        .iter()
                        .map(|variant| variant.price)
                        .max()
                        .unwrap_or(dish.base_price);
                    (min, max)
                };

                json!({
                    "id": dish.id,
                    "categoryId": dish.category_id,
                    "name": dish.name,
                    "slug": dish.slug,
                    "basePrice": dish.base_price,
                    "hidden": dish.hidden,
                    "soldOut": dish.sold_out,
                    "position": dish.position,
                    "variantCount": dish_variants.len(),
                    "soldOutVariants": sold_out_variants,
                    "addonCount": addon_count,
                    "priceMin": price_min,
                    "priceMax": price_max,
                    "tags": dish.tags.0,
                })
            })
            .collect();

        Ok((category_rows, dish_rows))
    }

    pub async fn create_category(name: &str) -> laravel::Result<Category> {
        let position = Self::all_categories()
            .await?
            .last()
            .map(|category| category.position)
            .unwrap_or(0)
            + 1;

        Category::create().name(name).position(position).hidden(false).await
    }

    pub async fn rename_category(mut category: Category, name: &str) -> laravel::Result<Category> {
        if category.name != name {
            update!(category { name: name }).await?;
        }

        Ok(category)
    }

    pub async fn reorder_categories(ids: &[u64]) -> laravel::Result<()> {
        let categories = Self::all_categories().await?;
        ensure_exact_ids(&categories.iter().map(|category| category.id).collect::<Vec<_>>(), ids)?;

        for (index, id) in ids.iter().enumerate() {
            let mut category = Category::find_or_fail(*id).await?;
            let position = index as i64 + 1;

            if category.position != position {
                update!(category { position: position }).await?;
            }
        }

        Ok(())
    }

    pub async fn set_category_hidden(staff: &User, mut category: Category, hidden: bool) -> laravel::Result<Category> {
        if category.hidden == hidden {
            return Ok(category);
        }

        let previous = category.hidden;
        update!(category { hidden: hidden }).await?;

        ActivityLog::record(
            staff,
            "menu.category.hidden",
            Some(("category", category.id)),
            json!({
                "name": category.name,
                "from": previous,
                "to": hidden,
            }),
        )
        .await?;

        Ok(category)
    }

    pub async fn reorder_dishes(category_id: u64, ids: &[u64]) -> laravel::Result<()> {
        let category = Category::find_or_fail(category_id).await?;
        let dishes = Dish::in_category_ordered(category.id).get().await?;
        ensure_exact_ids(&dishes.iter().map(|dish| dish.id).collect::<Vec<_>>(), ids)?;

        for (index, id) in ids.iter().enumerate() {
            let mut dish = Dish::find_or_fail(*id).await?;
            let position = index as i64 + 1;

            if dish.position != position {
                update!(dish { position: position }).await?;
            }
        }

        Ok(())
    }

    pub async fn set_dish_hidden(staff: &User, mut dish: Dish, hidden: bool) -> laravel::Result<Dish> {
        if dish.hidden == hidden {
            return Ok(dish);
        }

        let previous = dish.hidden;
        update!(dish { hidden: hidden }).await?;

        ActivityLog::record(
            staff,
            "menu.dish.hidden",
            Some(("dish", dish.id)),
            json!({
                "name": dish.name,
                "from": previous,
                "to": hidden,
            }),
        )
        .await?;

        Ok(dish)
    }

    pub async fn set_dish_sold_out(staff: &User, mut dish: Dish, sold_out: bool) -> laravel::Result<Dish> {
        if dish.sold_out == sold_out {
            return Ok(dish);
        }

        let previous = dish.sold_out;
        update!(dish { sold_out: sold_out }).await?;

        ActivityLog::record(
            staff,
            "menu.dish.sold_out",
            Some(("dish", dish.id)),
            json!({
                "name": dish.name,
                "from": previous,
                "to": sold_out,
            }),
        )
        .await?;

        Ok(dish)
    }

    /// Categories, global add-ons and the optional dish shaped for the A3 editor.
    pub async fn dish_editor_payload(dish_id: Option<u64>) -> laravel::Result<(Vec<Value>, Vec<Value>, Option<Value>)> {
        let categories = Self::all_categories().await?;
        let category_rows = categories
            .iter()
            .map(|category| {
                json!({
                    "id": category.id,
                    "name": category.name,
                    "hidden": category.hidden,
                })
            })
            .collect();

        let dish = match dish_id {
            Some(id) => Some(Dish::find_or_fail(id).await?),
            None => None,
        };

        let offered_ids: BTreeSet<u64> = match &dish {
            Some(dish) => dish
                .dish_addons()
                .get()
                .await?
                .into_iter()
                .map(|link| link.addon_id)
                .collect(),
            None => BTreeSet::new(),
        };

        let addon_rows = Addon::query()
            .order_by(Addon::id)
            .get()
            .await?
            .into_iter()
            .map(|addon| {
                json!({
                    "id": addon.id,
                    "name": addon.name,
                    "price": addon.price,
                    "offered": offered_ids.contains(&addon.id),
                })
            })
            .collect();

        let dish_row = match dish {
            Some(dish) => Some(Self::dish_editor_dish_payload(dish).await?),
            None => None,
        };

        Ok((category_rows, addon_rows, dish_row))
    }

    async fn dish_editor_dish_payload(dish: Dish) -> laravel::Result<Value> {
        let photo_url = Self::photo_url(dish.photo.as_deref()).await?;
        let mut variant_rows = Vec::new();

        for variant in dish.ordered_variants().get().await? {
            let variant_photo_url = Self::photo_url(variant.photo.as_deref()).await?;
            variant_rows.push(json!({
                "id": variant.id,
                "name": variant.name,
                "price": variant.price,
                "description": variant.description,
                "photoUrl": variant_photo_url,
                "soldOut": variant.sold_out,
                "position": variant.position,
            }));
        }

        Ok(json!({
            "id": dish.id,
            "name": dish.name,
            "categoryId": dish.category_id,
            "basePrice": dish.base_price,
            "description": dish.description,
            "photoUrl": photo_url,
            "tags": dish.tags.0,
            "soldOut": dish.sold_out,
            "hidden": dish.hidden,
            "perVariantPhoto": dish.per_variant_photo,
            "perVariantDescription": dish.per_variant_description,
            "variants": variant_rows,
        }))
    }

    /// Creates a dish or saves edits to one, including variants, add-ons and
    /// sold-out/hidden audit entries. Photo files are processed by the handler
    /// and their old replacements are removed here once the save succeeds.
    pub async fn save_dish(staff: &User, existing: Option<Dish>, draft: DishDraft) -> laravel::Result<Dish> {
        let variants_min = draft
            .variants
            .as_ref()
            .filter(|variants| !variants.is_empty())
            .and_then(|variants| variants.iter().map(|variant| variant.price).min());
        let base_price = match variants_min {
            Some(price) => price,
            None => draft
                .base_price
                .or_else(|| existing.as_ref().map(|dish| dish.base_price))
                .ok_or_else(|| laravel::Error::msg("A price is required."))?,
        };

        if base_price <= 0 {
            return Err(laravel::Error::msg("A price must be a positive integer."));
        }

        let category = Category::first_where(Category::id.eq(draft.category_id))
            .await?
            .ok_or_else(|| laravel::Error::msg("That category does not exist."))?;

        let mut old_photos: Vec<String> = Vec::new();
        let dish = match existing {
            Some(mut dish) => {
                let old_sold_out = dish.sold_out;
                let old_hidden = dish.hidden;
                let position = if dish.category_id == category.id {
                    dish.position
                } else {
                    next_dish_position(category.id).await?
                };
                let next_photo = resolve_photo(
                    dish.photo.clone(),
                    draft.photo.clone(),
                    draft.remove_photo,
                    &mut old_photos,
                );

                update!(dish {
                    category_id: category.id,
                    name: draft.name.clone(),
                    base_price: base_price,
                    description: draft.description.clone(),
                    photo: next_photo,
                    tags: draft.tags.clone(),
                    sold_out: draft.sold_out,
                    hidden: draft.hidden,
                    position: position,
                    per_variant_photo: draft.per_variant_photo,
                    per_variant_description: draft.per_variant_description,
                })
                .await?;

                if old_sold_out != dish.sold_out {
                    ActivityLog::record(
                        staff,
                        "menu.dish.sold_out",
                        Some(("dish", dish.id)),
                        json!({
                            "name": dish.name,
                            "from": old_sold_out,
                            "to": dish.sold_out,
                        }),
                    )
                    .await?;
                }

                if old_hidden != dish.hidden {
                    ActivityLog::record(
                        staff,
                        "menu.dish.hidden",
                        Some(("dish", dish.id)),
                        json!({
                            "name": dish.name,
                            "from": old_hidden,
                            "to": dish.hidden,
                        }),
                    )
                    .await?;
                }

                dish
            }
            None => {
                let position = next_dish_position(category.id).await?;
                let next_photo = resolve_photo(None, draft.photo.clone(), draft.remove_photo, &mut old_photos);
                let slug = unique_slug(&draft.name).await?;

                Dish::create()
                    .category_id(category.id)
                    .name(draft.name.clone())
                    .slug(slug)
                    .base_price(base_price)
                    .description(draft.description.clone())
                    .photo(next_photo)
                    .tags(draft.tags.clone())
                    .sold_out(draft.sold_out)
                    .hidden(draft.hidden)
                    .position(position)
                    .per_variant_photo(draft.per_variant_photo)
                    .per_variant_description(draft.per_variant_description)
                    .await?
            }
        };

        if let Some(variants) = draft.variants {
            Self::sync_variants(staff, &dish, variants, &mut old_photos).await?;
        }

        if let Some(addons) = draft.addons {
            Self::sync_addons(&dish, addons).await?;
        }

        menu_photos::delete_paths(&old_photos).await?;

        Ok(dish)
    }

    async fn sync_variants(
        staff: &User,
        dish: &Dish,
        variants: Vec<VariantDraft>,
        old_photos: &mut Vec<String>,
    ) -> laravel::Result<()> {
        let existing = dish.ordered_variants().get().await?;
        let mut remaining: HashMap<u64, DishVariant> =
            existing.into_iter().map(|variant| (variant.id, variant)).collect();

        for (index, draft) in variants.into_iter().enumerate() {
            let position = index as i64 + 1;

            match draft.id {
                Some(id) => {
                    let Some(mut variant) = remaining.remove(&id) else {
                        return Err(laravel::Error::msg("An option does not belong to this dish."));
                    };
                    let old_sold_out = variant.sold_out;
                    let next_photo = resolve_photo(variant.photo.clone(), draft.photo, draft.remove_photo, old_photos);

                    update!(variant {
                        name: draft.name.clone(),
                        price: draft.price,
                        description: draft.description,
                        photo: next_photo,
                        sold_out: draft.sold_out,
                        position: position,
                    })
                    .await?;

                    if old_sold_out != variant.sold_out {
                        ActivityLog::record(
                            staff,
                            "menu.variant.sold_out",
                            Some(("variant", variant.id)),
                            json!({
                                "name": variant.name,
                                "dishId": dish.id,
                                "from": old_sold_out,
                                "to": variant.sold_out,
                            }),
                        )
                        .await?;
                    }
                }
                None => {
                    DishVariant::create()
                        .dish_id(dish.id)
                        .name(draft.name)
                        .price(draft.price)
                        .description(draft.description)
                        .photo(draft.photo)
                        .sold_out(draft.sold_out)
                        .position(position)
                        .await?;
                }
            }
        }

        for (_, variant) in remaining {
            if let Some(photo) = variant.photo.clone()
                && !photo.is_empty()
            {
                old_photos.push(photo);
            }
            variant.delete().await?;
        }

        Ok(())
    }

    async fn sync_addons(dish: &Dish, addons: Vec<AddonDraft>) -> laravel::Result<()> {
        let existing = Addon::query().get().await?;
        let mut remaining: HashMap<u64, Addon> = existing.into_iter().map(|addon| (addon.id, addon)).collect();
        let mut offered_ids: BTreeSet<u64> = BTreeSet::new();

        for draft in addons {
            let addon_id = match draft.id {
                Some(id) => {
                    let Some(mut addon) = remaining.remove(&id) else {
                        return Err(laravel::Error::msg("An add-on no longer exists."));
                    };

                    if addon.name != draft.name || addon.price != draft.price {
                        update!(addon {
                            name: draft.name.clone(),
                            price: draft.price,
                        })
                        .await?;
                    }

                    addon.id
                }
                None => {
                    let addon = Addon::create().name(draft.name.clone()).price(draft.price).await?;
                    addon.id
                }
            };

            if draft.offered {
                offered_ids.insert(addon_id);
            }
        }

        for (_, addon) in remaining {
            DishAddon::query()
                .filter(DishAddon::addon_id.eq(addon.id))
                .delete()
                .await?;
            addon.delete().await?;
        }

        DishAddon::query()
            .filter(DishAddon::dish_id.eq(dish.id))
            .delete()
            .await?;

        for addon_id in offered_ids {
            DishAddon::create().dish_id(dish.id).addon_id(addon_id).await?;
        }

        Ok(())
    }

    async fn photo_url(path: Option<&str>) -> laravel::Result<Option<String>> {
        match path {
            Some(path) if !path.is_empty() => Ok(Some(storage::disk("public")?.url(path).await?)),
            _ => Ok(None),
        }
    }

    /// Categories shown on the public site: never hidden ones.
    pub async fn public_categories() -> laravel::Result<Vec<Category>> {
        Category::ordered().filter(Category::hidden.eq(false)).get().await
    }

    /// Dishes shown inside a public category: no hidden dishes, and nothing
    /// from a hidden category.
    pub async fn public_dishes(category: &Category) -> laravel::Result<Vec<Dish>> {
        if category.hidden {
            return Ok(Vec::new());
        }

        Dish::in_category_ordered(category.id)
            .filter(Dish::hidden.eq(false))
            .get()
            .await
    }

    /// The full public menu, with hidden categories and dishes removed.
    pub async fn public_menu() -> laravel::Result<Vec<PublicCategory>> {
        let mut menu = Vec::new();

        for category in Self::public_categories().await? {
            let dishes = Self::public_dishes(&category).await?;
            menu.push(PublicCategory { category, dishes });
        }

        Ok(menu)
    }
}

fn resolve_photo(
    old: Option<String>,
    new: Option<String>,
    remove: bool,
    old_photos: &mut Vec<String>,
) -> Option<String> {
    if let Some(new_path) = new {
        if let Some(old_path) = old
            && old_path != new_path
            && !old_path.is_empty()
        {
            old_photos.push(old_path);
        }
        Some(new_path)
    } else if remove {
        if let Some(old_path) = old
            && !old_path.is_empty()
        {
            old_photos.push(old_path);
        }
        None
    } else {
        old
    }
}

async fn next_dish_position(category_id: u64) -> laravel::Result<i64> {
    Ok(Dish::in_category_ordered(category_id)
        .get()
        .await?
        .last()
        .map(|dish| dish.position)
        .unwrap_or(0)
        + 1)
}

async fn unique_slug(name: &str) -> laravel::Result<String> {
    let base = slugify(name);
    let mut suffix = 1u32;

    loop {
        let candidate = if suffix == 1 {
            base.clone()
        } else {
            format!("{base}-{suffix}")
        };

        if Dish::first_where(Dish::slug.eq(candidate.as_str())).await?.is_none() {
            return Ok(candidate);
        }

        suffix += 1;
    }
}

fn slugify(name: &str) -> String {
    let mut slug = String::new();
    let mut pending_dash = false;

    for character in name.chars().flat_map(char::to_lowercase) {
        if character.is_ascii_alphanumeric() {
            if pending_dash && !slug.is_empty() {
                slug.push('-');
            }
            pending_dash = false;
            slug.push(character);
        } else {
            pending_dash = true;
        }
    }

    if slug.is_empty() { "dish".to_owned() } else { slug }
}

fn ensure_exact_ids(existing: &[u64], requested: &[u64]) -> laravel::Result<()> {
    let existing_set: BTreeSet<u64> = existing.iter().copied().collect();
    let requested_set: BTreeSet<u64> = requested.iter().copied().collect();

    if existing_set != requested_set || requested_set.len() != requested.len() {
        return Err(laravel::Error::msg(
            "The reorder list must contain each item exactly once.",
        ));
    }

    Ok(())
}
