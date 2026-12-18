use laravel::model::{BelongsTo, model};

use crate::models::{Addon, Dish};

#[model(table = "dish_addon")]
pub struct DishAddon {
    pub id: u64,
    pub dish_id: u64,
    pub addon_id: u64,
    #[belongs_to]
    pub dish: BelongsTo<Dish>,
    #[belongs_to]
    pub addon: BelongsTo<Addon>,
}
