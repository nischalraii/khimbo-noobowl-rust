use app::models::{Addon, Category, Combo, ComboItem, Dish, DishAddon, DishVariant};
use laravel::testing::prelude::*;

fn app_with_seed_admin() -> Application {
    app::testing::configure()
        .with_env("SEED_ADMIN_USERNAME", "menu-owner")
        .with_env("SEED_ADMIN_PASSWORD", "menu-password")
        .create()
}

struct ExpectedDish {
    name: &'static str,
    base_price: i64,
    variants: &'static [(&'static str, i64)],
    addons: &'static [(&'static str, i64)],
}

struct ExpectedCategory {
    name: &'static str,
    dishes: &'static [ExpectedDish],
}

const EXPECTED_MENU: &[ExpectedCategory] = &[
    ExpectedCategory {
        name: "Food",
        dishes: &[
            ExpectedDish {
                name: "Keema Noodle",
                base_price: 200,
                variants: &[("Buff", 200), ("Chicken", 200)],
                addons: &[],
            },
            ExpectedDish {
                name: "Current Sukuti",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Thukpa",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 200)],
                addons: &[],
            },
            ExpectedDish {
                name: "Momo",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 220)],
                addons: &[],
            },
            ExpectedDish {
                name: "Chowmein",
                base_price: 140,
                variants: &[("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 200)],
                addons: &[],
            },
            ExpectedDish {
                name: "Kothey Momo",
                base_price: 170,
                variants: &[("Veg", 170), ("Buff", 210), ("Pork", 230), ("Chicken", 250)],
                addons: &[],
            },
        ],
    },
    ExpectedCategory {
        name: "Snacks",
        dishes: &[
            ExpectedDish {
                name: "Chatpate",
                base_price: 100,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Panipuri",
                base_price: 100,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Fulki",
                base_price: 110,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Special Sukuti Laphing",
                base_price: 110,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Laphing",
                base_price: 70,
                variants: &[("Chauchau", 70), ("Chips", 80), ("Mix", 90)],
                addons: &[("Jhol", 10)],
            },
        ],
    },
    ExpectedCategory {
        name: "Hot drinks",
        dishes: &[
            ExpectedDish {
                name: "Tea",
                base_price: 30,
                variants: &[("Black", 30), ("Milk", 40), ("Lemon", 35)],
                addons: &[],
            },
            ExpectedDish {
                name: "Hot Lemon with Honey",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
        ],
    },
    ExpectedCategory {
        name: "Cold drinks",
        dishes: &[
            ExpectedDish {
                name: "Iced Tea",
                base_price: 150,
                variants: &[("Peach", 150), ("Lemon", 150), ("Apple", 160)],
                addons: &[],
            },
            ExpectedDish {
                name: "Lemonade",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Mint Lemonade",
                base_price: 140,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Coke / Sprite / Fanta",
                base_price: 85,
                variants: &[("Coke", 85), ("Sprite", 85), ("Fanta", 85)],
                addons: &[],
            },
        ],
    },
    ExpectedCategory {
        name: "Mocktails",
        dishes: &[
            ExpectedDish {
                name: "Virgin Mojito",
                base_price: 160,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Shirley Temple",
                base_price: 180,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Blue Lagoon",
                base_price: 180,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Sunrise",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Ocean Breeze",
                base_price: 200,
                variants: &[],
                addons: &[],
            },
        ],
    },
    ExpectedCategory {
        name: "New arrivals",
        dishes: &[
            ExpectedDish {
                name: "Khimbo Noods & Balls",
                base_price: 290,
                variants: &[],
                addons: &[],
            },
            ExpectedDish {
                name: "Khimbo Creamy Noodles",
                base_price: 220,
                variants: &[],
                addons: &[("Chicken", 40)],
            },
            ExpectedDish {
                name: "Cheesy Ring Sadeko",
                base_price: 120,
                variants: &[],
                addons: &[],
            },
        ],
    },
];

#[laravel::test(app = app_with_seed_admin)]
async fn seeder_loads_the_six_categories_in_order(_app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;

    let categories = Category::ordered().get().await?;
    let names: Vec<&str> = categories.iter().map(|category| category.name.as_str()).collect();
    assert_eq!(
        names,
        [
            "Food",
            "Snacks",
            "Hot drinks",
            "Cold drinks",
            "Mocktails",
            "New arrivals",
        ]
    );

    for (index, category) in categories.iter().enumerate() {
        assert_eq!(category.position, index as i64 + 1);
        assert!(!category.hidden);
    }

    app::seeders::database().await?;
    assert_eq!(Category::query().count().await?, 6);
    assert_eq!(Dish::query().count().await?, 25);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn momo_has_four_variants_and_laphing_has_three_variants_and_jhol(_app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;

    let momo = Dish::first_where(Dish::name.eq("Momo")).await?.expect("Momo is seeded");
    let momo_variants = momo.ordered_variants().get().await?;
    let momo_rows: Vec<(&str, i64)> = momo_variants
        .iter()
        .map(|variant| (variant.name.as_str(), variant.price))
        .collect();
    assert_eq!(
        momo_rows,
        [("Veg", 140), ("Buff", 180), ("Pork", 200), ("Chicken", 220)]
    );

    let laphing = Dish::first_where(Dish::name.eq("Laphing"))
        .await?
        .expect("Laphing is seeded");
    let laphing_variants = laphing.ordered_variants().get().await?;
    let laphing_rows: Vec<(&str, i64)> = laphing_variants
        .iter()
        .map(|variant| (variant.name.as_str(), variant.price))
        .collect();
    assert_eq!(laphing_rows, [("Chauchau", 70), ("Chips", 80), ("Mix", 90)]);

    let links = laphing.dish_addons().with(DishAddon::addon).get().await?;
    assert_eq!(links.len(), 1);
    assert_eq!(links[0].addon.name, "Jhol");
    assert_eq!(links[0].addon.price, 10);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn seeder_matches_the_printed_menu_line_by_line(_app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;

    let categories = Category::ordered().get().await?;
    assert_eq!(categories.len(), EXPECTED_MENU.len());

    for (category, expected_category) in categories.iter().zip(EXPECTED_MENU) {
        assert_eq!(category.name, expected_category.name);

        let dishes = category.ordered_dishes().get().await?;
        assert_eq!(dishes.len(), expected_category.dishes.len());

        for (dish, expected_dish) in dishes.iter().zip(expected_category.dishes) {
            assert_eq!(dish.name, expected_dish.name);
            assert_eq!(dish.base_price, expected_dish.base_price);
            assert!(!dish.sold_out);
            assert!(!dish.hidden);
            assert!(dish.tags.0.is_empty());

            let variants = dish.ordered_variants().get().await?;
            let variant_rows: Vec<(&str, i64)> = variants
                .iter()
                .map(|variant| (variant.name.as_str(), variant.price))
                .collect();
            assert_eq!(variant_rows, expected_dish.variants);
            assert!(variants.iter().all(|variant| !variant.sold_out));

            let links = dish.dish_addons().with(DishAddon::addon).get().await?;
            let mut addon_rows: Vec<(&str, i64)> = links
                .iter()
                .map(|link| (link.addon.name.as_str(), link.addon.price))
                .collect();
            addon_rows.sort_unstable();
            let mut expected_addons: Vec<(&str, i64)> = expected_dish.addons.to_vec();
            expected_addons.sort_unstable();
            assert_eq!(addon_rows, expected_addons);
        }
    }

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn combo_items_can_reference_a_dish_or_variant(_app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;

    let dish = Dish::first_where(Dish::name.eq("Current Sukuti"))
        .await?
        .expect("Current Sukuti is seeded");
    let variant_dish = Dish::first_where(Dish::name.eq("Momo")).await?.expect("Momo is seeded");
    let variant = variant_dish
        .ordered_variants()
        .get()
        .await?
        .into_iter()
        .next()
        .expect("Momo has variants");

    let combo = Combo::create().name("Test combo").price(250).hidden(false).await?;

    ComboItem::create()
        .combo_id(combo.id)
        .dish_id(Some(dish.id))
        .variant_id(None::<u64>)
        .quantity(1)
        .await?;
    ComboItem::create()
        .combo_id(combo.id)
        .dish_id(None::<u64>)
        .variant_id(Some(variant.id))
        .quantity(2)
        .await?;

    let loaded = Combo::query().with(Combo::items).find_or_fail(combo.id).await?;
    assert_eq!(loaded.items.len(), 2);
    assert_eq!(
        loaded
            .items
            .iter()
            .map(|item| (item.dish_id, item.variant_id, item.quantity))
            .collect::<Vec<_>>(),
        [(Some(dish.id), None, 1), (None, Some(variant.id), 2),]
    );

    assert_eq!(Addon::query().count().await?, 2);
    assert_eq!(DishVariant::query().count().await?, 30);

    Ok(())
}
