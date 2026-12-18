use laravel::db::Builder;
use laravel::model::{HasMany, model};

use crate::models::Dish;

#[model]
pub struct Category {
    pub id: u64,
    pub name: String,
    pub position: i64,
    #[default]
    pub hidden: bool,
    #[has_many]
    pub dishes: HasMany<Dish>,
}

impl Category {
    /// Categories in menu display order.
    pub fn ordered() -> Builder<Self> {
        Self::query().order_by(Self::position).order_by(Self::id)
    }

    /// This category's dishes in display order.
    pub fn ordered_dishes(&self) -> Builder<Dish> {
        self.dishes().order_by(Dish::position).order_by(Dish::id)
    }
}
