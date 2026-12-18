use laravel::db::seeder;
use laravel::model::{create, update};

use crate::config::services::SeedAdmin;
use crate::models::{Addon, Category, Dish, DishAddon, DishVariant, Role, User};

struct MenuCategory {
    name: &'static str,
    dishes: &'static [MenuDish],
}

struct MenuDish {
    name: &'static str,
    slug: &'static str,
    base_price: i64,
    variants: &'static [(&'static str, i64)],
    addons: &'static [(&'static str, i64)],
}

const MENU: &[MenuCategory] = &[
    MenuCategory {
        name: "Food",
        dishes: &[
            MenuDish {
                name: "Keema Noodle",
                slug: "keema-noodle",
                base_price: 200,
                variants: &[("Buff", 200), ("Chicken", 200)],
                addons: &[],
            },
            MenuDish {
                name: "Current Sukuti",
                slug: "current-sukuti",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Thukpa",
                slug: "thukpa",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 200)],
                addons: &[],
            },
            MenuDish {
                name: "Momo",
                slug: "momo",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 220)],
                addons: &[],
            },
            MenuDish {
                name: "Chowmein",
                slug: "chowmein",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 200)],
                addons: &[],
            },
            MenuDish {
                name: "Kothey Momo",
                slug: "kothey-momo",
                base_price: 170,
                variants: &[("Veg", 170), ("Buff", 210), ("Pork", 230), ("Chicken", 250)],
                addons: &[],
            },
        ],
    },
    MenuCategory {
        name: "Snacks",
        dishes: &[
            MenuDish {
                name: "Chatpate",
                slug: "chatpate",
                base_price: 100,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Panipuri",
                slug: "panipuri",
                base_price: 100,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Fulki",
                slug: "fulki",
                base_price: 110,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Special Sukuti Laphing",
                slug: "special-sukuti-laphing",
                base_price: 110,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Laphing",
                slug: "laphing",
                base_price: 70,
                variants: &[("Chauchau", 70), ("Chips", 80), ("Mix", 90)],
                addons: &[("Jhol", 10)],
            },
        ],
    },
    MenuCategory {
        name: "Hot drinks",
        dishes: &[
            MenuDish {
                name: "Tea",
                slug: "tea",
                base_price: 30,
                variants: &[("Black", 30), ("Milk", 40), ("Lemon", 35)],
                addons: &[],
            },
            MenuDish {
                name: "Hot Lemon with Honey",
                slug: "hot-lemon-with-honey",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
        ],
    },
    MenuCategory {
        name: "Cold drinks",
        dishes: &[
            MenuDish {
                name: "Iced Tea",
                slug: "iced-tea",
                base_price: 150,
                variants: &[("Peach", 150), ("Lemon", 150), ("Apple", 160)],
                addons: &[],
            },
            MenuDish {
                name: "Lemonade",
                slug: "lemonade",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Mint Lemonade",
                slug: "mint-lemonade",
                base_price: 140,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Coke / Sprite / Fanta",
                slug: "coke-sprite-fanta",
                base_price: 85,
                variants: &[("Coke", 85), ("Sprite", 85), ("Fanta", 85)],
                addons: &[],
            },
        ],
    },
    MenuCategory {
        name: "Mocktails",
        dishes: &[
            MenuDish {
                name: "Virgin Mojito",
                slug: "virgin-mojito",
                base_price: 160,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Shirley Temple",
                slug: "shirley-temple",
                base_price: 180,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Blue Lagoon",
                slug: "blue-lagoon",
                base_price: 180,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Sunrise",
                slug: "sunrise",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Ocean Breeze",
                slug: "ocean-breeze",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
        ],
    },
    MenuCategory {
        name: "New arrivals",
        dishes: &[
            MenuDish {
                name: "Khimbo Noods & Balls",
                slug: "khimbo-noods-balls",
                base_price: 290,
                variants: &[],
                addons: &[],
            },
            MenuDish {
                name: "Khimbo Creamy Noodles",
                slug: "khimbo-creamy-noodles",
                base_price: 220,
                variants: &[],
                addons: &[("Chicken", 40)],
            },
            MenuDish {
                name: "Cheesy Ring Sadeko",
                slug: "cheesy-ring-sadeko",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
        ],
    },
];

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let config = laravel::config();
    let admin = config.section::<SeedAdmin>();

    let username = admin
        .username
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| laravel::Error::msg("SEED_ADMIN_USERNAME is required to seed the admin"))?;

    let password = admin
        .password
        .as_deref()
        .filter(|value| !value.is_empty())
        .ok_or_else(|| laravel::Error::msg("SEED_ADMIN_PASSWORD is required to seed the admin"))?;

    if let Some(mut user) = User::first_where(User::username.eq(username)).await? {
        update!(user {
            name: "Owner",
            password,
            role: Role::Admin,
            active: true,
        })
        .await?;
    } else {
        create!(User {
            name: "Owner",
            username,
            password,
            role: Role::Admin,
            active: true,
        })
        .await?;
    }

    seed_menu().await?;

    Ok(())
}

async fn seed_menu() -> laravel::Result<()> {
    // Keep the starting menu from being duplicated if the owner re-runs the seeder.
    if Category::query().count().await? > 0 {
        return Ok(());
    }

    let mut addon_ids: Vec<(&'static str, u64)> = Vec::new();
    for category in MENU {
        for dish in category.dishes {
            for (name, price) in dish.addons {
                if !addon_ids.iter().any(|(existing, _)| existing == name) {
                    let addon = Addon::create().name(*name).price(*price).await?;
                    addon_ids.push((name, addon.id));
                }
            }
        }
    }

    for (category_position, category) in MENU.iter().enumerate() {
        let category_row = Category::create()
            .name(category.name)
            .position(category_position as i64 + 1)
            .hidden(false)
            .await?;

        for (dish_position, dish) in category.dishes.iter().enumerate() {
            let dish_row = Dish::create()
                .category_id(category_row.id)
                .name(dish.name)
                .slug(dish.slug)
                .base_price(dish.base_price)
                .description(None::<String>)
                .photo(None::<String>)
                .tags(Vec::<String>::new())
                .sold_out(false)
                .hidden(false)
                .position(dish_position as i64 + 1)
                .per_variant_photo(false)
                .per_variant_description(false)
                .await?;

            for (variant_position, (name, price)) in dish.variants.iter().enumerate() {
                DishVariant::create()
                    .dish_id(dish_row.id)
                    .name(*name)
                    .price(*price)
                    .photo(None::<String>)
                    .description(None::<String>)
                    .sold_out(false)
                    .position(variant_position as i64 + 1)
                    .await?;
            }

            for (addon_name, _) in dish.addons {
                let addon_id = addon_ids
                    .iter()
                    .find_map(|(name, id)| (*name == *addon_name).then_some(*id))
                    .ok_or_else(|| laravel::Error::msg("seeded add-on is missing"))?;

                DishAddon::create().dish_id(dish_row.id).addon_id(addon_id).await?;
            }
        }
    }

    Ok(())
}
