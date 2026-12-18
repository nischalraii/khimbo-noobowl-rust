use laravel::model::{HasMany, model};

use crate::models::DishAddon;

#[model]
pub struct Addon {
    pub id: u64,
    pub name: String,
    pub price: i64,
    #[has_many]
    pub dish_addons: HasMany<DishAddon>,
}
