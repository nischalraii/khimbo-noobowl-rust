use laravel::model::{HasMany, model};

use crate::models::ComboItem;

#[model]
pub struct Combo {
    pub id: u64,
    pub name: String,
    pub price: i64,
    #[default]
    pub hidden: bool,
    #[has_many]
    pub items: HasMany<ComboItem>,
}
