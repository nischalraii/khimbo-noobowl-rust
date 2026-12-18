use laravel::model::{BelongsTo, model};

use crate::models::{Combo, Dish, DishVariant};

#[model]
pub struct ComboItem {
    pub id: u64,
    pub combo_id: u64,
    pub dish_id: Option<u64>,
    pub variant_id: Option<u64>,
    #[default]
    pub quantity: i64,
    #[belongs_to]
    pub combo: BelongsTo<Combo>,
    #[belongs_to]
    pub dish: BelongsTo<Option<Dish>>,
    #[belongs_to]
    pub variant: BelongsTo<Option<DishVariant>>,
}
