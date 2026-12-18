use laravel::db::{self, Builder};
use laravel::model::{BelongsTo, HasMany, model};

use crate::models::{Category, ComboItem, DishAddon, DishVariant};

#[model]
pub struct Dish {
    pub id: u64,
    pub category_id: u64,
    pub name: String,
    pub slug: String,
    pub base_price: i64,
    pub description: Option<String>,
    pub photo: Option<String>,
    #[default]
    pub tags: db::Json<Vec<String>>,
    #[default]
    pub sold_out: bool,
    #[default]
    pub hidden: bool,
    pub position: i64,
    #[default]
    pub per_variant_photo: bool,
    #[default]
    pub per_variant_description: bool,
    #[belongs_to]
    pub category: BelongsTo<Category>,
    #[has_many]
    pub variants: HasMany<DishVariant>,
    #[has_many]
    pub dish_addons: HasMany<DishAddon>,
    #[has_many]
    pub combo_items: HasMany<ComboItem>,
}

impl Dish {
    /// Dishes in menu display order across all categories.
    pub fn ordered() -> Builder<Self> {
        Self::query()
            .order_by(Self::category_id)
            .order_by(Self::position)
            .order_by(Self::id)
    }

    /// Dishes in one category, in display order.
    pub fn in_category_ordered(category_id: u64) -> Builder<Self> {
        Self::query()
            .filter(Self::category_id.eq(category_id))
            .order_by(Self::position)
            .order_by(Self::id)
    }

    /// This dish's variants in display order.
    pub fn ordered_variants(&self) -> Builder<DishVariant> {
        self.variants()
            .order_by(DishVariant::position)
            .order_by(DishVariant::id)
    }
}
