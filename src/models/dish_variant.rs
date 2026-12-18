use laravel::model::{BelongsTo, HasMany, model};

use crate::models::{ComboItem, Dish};

#[model]
pub struct DishVariant {
    pub id: u64,
    pub dish_id: u64,
    pub name: String,
    pub price: i64,
    pub photo: Option<String>,
    pub description: Option<String>,
    #[default]
    pub sold_out: bool,
    pub position: i64,
    #[belongs_to]
    pub dish: BelongsTo<Dish>,
    #[has_many(foreign_key = "variant_id")]
    pub combo_items: HasMany<ComboItem>,
}
