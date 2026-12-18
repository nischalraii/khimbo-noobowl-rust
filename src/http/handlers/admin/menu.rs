use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::{InvalidInput, Valid};

use crate::models::{Category, Dish, User};
use crate::services::Menu;

#[laravel::input]
#[validate(authenticated)]
pub struct CategoryNameInput {
    #[validate(required, max_length(80))]
    pub name: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ReorderInput {
    #[validate(required, min_items(1), max_items(500))]
    pub ids: Vec<u64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct HiddenInput {
    pub hidden: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SoldOutInput {
    pub sold_out: bool,
}

pub async fn show() -> laravel::Result<Page> {
    let (categories, dishes) = Menu::dishes_admin_payload().await?;

    Ok(inertia::render(
        "Admin/Menu",
        props! {
            categories => categories,
            dishes => dishes,
        },
    ))
}

pub async fn categories_show() -> laravel::Result<Page> {
    let categories = Menu::categories_admin_payload().await?;

    Ok(inertia::render(
        "Admin/Categories",
        props! {
            categories => categories,
        },
    ))
}

pub async fn category_store(Valid(input): Valid<CategoryNameInput>) -> laravel::Result<Redirect> {
    let name = trimmed_name(input.name)?;
    Menu::create_category(&name).await?;

    Ok(Redirect::to("/admin/menu/categories"))
}

pub async fn category_rename(category: Category, Valid(input): Valid<CategoryNameInput>) -> laravel::Result<Redirect> {
    let name = trimmed_name(input.name)?;
    Menu::rename_category(category, &name).await?;

    Ok(Redirect::to("/admin/menu/categories"))
}

pub async fn category_reorder(Valid(input): Valid<ReorderInput>) -> laravel::Result<Redirect> {
    Menu::reorder_categories(&input.ids).await?;

    Ok(Redirect::to("/admin/menu/categories"))
}

pub async fn category_hidden(
    category: Category,
    staff: Authenticated<User>,
    Valid(input): Valid<HiddenInput>,
) -> laravel::Result<Redirect> {
    Menu::set_category_hidden(&staff, category, input.hidden).await?;

    Ok(Redirect::to("/admin/menu/categories"))
}

pub async fn dish_reorder(category: Category, Valid(input): Valid<ReorderInput>) -> laravel::Result<Redirect> {
    Menu::reorder_dishes(category.id, &input.ids).await?;

    Ok(Redirect::to("/admin/menu"))
}

pub async fn dish_hidden(
    dish: Dish,
    staff: Authenticated<User>,
    Valid(input): Valid<HiddenInput>,
) -> laravel::Result<Redirect> {
    Menu::set_dish_hidden(&staff, dish, input.hidden).await?;

    Ok(Redirect::to("/admin/menu"))
}

pub async fn dish_sold_out(
    dish: Dish,
    staff: Authenticated<User>,
    Valid(input): Valid<SoldOutInput>,
) -> laravel::Result<Redirect> {
    Menu::set_dish_sold_out(&staff, dish, input.sold_out).await?;

    Ok(Redirect::to("/admin/menu"))
}

fn trimmed_name(value: String) -> laravel::Result<String> {
    let name = value.trim().to_owned();

    if name.is_empty() {
        let mut errors = InvalidInput::new();
        errors.add("name", "Category name is required.");
        return Err(errors.into());
    }

    Ok(name)
}
