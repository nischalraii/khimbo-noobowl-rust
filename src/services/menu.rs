use std::collections::BTreeSet;

use laravel::model::update;
use serde_json::{Value, json};

use crate::models::{Category, Dish, DishAddon, DishVariant, User};
use crate::services::ActivityLog;

/// Menu reads and writes shared by the admin lists and the public menu.
pub struct Menu;

pub struct PublicCategory {
    pub category: Category,
    pub dishes: Vec<Dish>,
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
