use std::io::Cursor;

use app::models::{ActivityLog, Addon, Category, Dish, DishAddon, DishVariant, Role, User};
use image::{DynamicImage, ImageFormat, Rgb, RgbImage};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;
use serde_json::{Value, json};

fn app_with_seed_admin() -> Application {
    app::testing::configure()
        .with_env("SEED_ADMIN_USERNAME", "dish-editor-owner")
        .with_env("SEED_ADMIN_PASSWORD", "dish-editor-password")
        .create()
}

async fn admin(username: &str) -> laravel::Result<User> {
    create!(User::factory() {
        name: "Owner",
        username,
        password: "password",
        role: Role::Admin,
        active: true,
    })
    .await
}

async fn staff(username: &str, role: Role) -> laravel::Result<User> {
    create!(User::factory() {
        name: "Staff",
        username,
        password: "password",
        role,
        active: true,
    })
    .await
}

fn form_fields(dish: &Dish) -> Vec<(String, String)> {
    vec![
        ("name".to_owned(), dish.name.clone()),
        ("category_id".to_owned(), dish.category_id.to_string()),
        ("base_price".to_owned(), dish.base_price.to_string()),
        ("description".to_owned(), dish.description.clone().unwrap_or_default()),
    ]
}

async fn addons_payload(dish_id: Option<u64>) -> laravel::Result<Vec<Value>> {
    let offered: Vec<u64> = match dish_id {
        Some(dish_id) => DishAddon::query()
            .filter(DishAddon::dish_id.eq(dish_id))
            .get()
            .await?
            .into_iter()
            .map(|link| link.addon_id)
            .collect(),
        None => Vec::new(),
    };

    Ok(Addon::query()
        .order_by(Addon::id)
        .get()
        .await?
        .into_iter()
        .map(|addon| {
            json!({
                "id": addon.id,
                "name": addon.name,
                "price": addon.price,
                "offered": offered.contains(&addon.id),
            })
        })
        .collect())
}

#[laravel::test(app = app_with_seed_admin)]
async fn create_dish_with_variants_uses_variant_prices_and_saves_addons(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("create-dish").await?;
    let food = Category::first_where(Category::name.eq("Food"))
        .await?
        .expect("Food is seeded");
    let jhol = Addon::first_where(Addon::name.eq("Jhol"))
        .await?
        .expect("Jhol is seeded");

    let mut addons = addons_payload(None).await?;
    for addon in &mut addons {
        if addon["id"] == jhol.id {
            addon["offered"] = json!(true);
        }
    }
    addons.push(json!({
        "name": "Extra achar",
        "price": 20,
        "offered": true,
    }));

    let response = app
        .post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "  Test Momo  ",
            "category_id": food.id,
            "base_price": 999,
            "description": "  Tasty dumplings  ",
            "tags": ["veg", "new"],
            "sold_out": false,
            "hidden": false,
            "per_variant_photo": false,
            "per_variant_description": true,
            "variants": [
                {
                    "name": "Small",
                    "price": 140,
                    "description": "  Small plate  ",
                    "sold_out": false
                },
                {
                    "name": "Large",
                    "price": 220,
                    "description": "Large plate",
                    "sold_out": true
                }
            ],
            "addons": addons,
        }))
        .await;

    let dish = Dish::first_where(Dish::name.eq("Test Momo"))
        .await?
        .expect("new dish exists");
    response.assert_redirect_to(format!("/admin/menu/{}", dish.id));

    assert_eq!(dish.category_id, food.id);
    assert_eq!(dish.base_price, 140, "variant prices decide the base price");
    assert_eq!(dish.description.as_deref(), Some("Tasty dumplings"));
    assert_eq!(dish.slug, "test-momo");
    assert_eq!(dish.position, 7);
    assert_eq!(dish.tags.0, vec!["veg", "new"]);
    assert!(dish.per_variant_description);
    assert!(!dish.per_variant_photo);

    let variants = dish.ordered_variants().get().await?;
    assert_eq!(variants.len(), 2);
    assert_eq!(
        variants
            .iter()
            .map(|variant| (variant.name.as_str(), variant.price, variant.position))
            .collect::<Vec<_>>(),
        [("Small", 140, 1), ("Large", 220, 2)]
    );
    assert_eq!(variants[0].description.as_deref(), Some("Small plate"));
    assert!(variants[1].sold_out);

    assert_eq!(Addon::query().count().await?, 3);
    let extra = Addon::first_where(Addon::name.eq("Extra achar"))
        .await?
        .expect("new add-on exists");
    assert_eq!(extra.price, 20);
    let links = dish.dish_addons().get().await?;
    let linked: Vec<u64> = links.iter().map(|link| link.addon_id).collect();
    assert_eq!(linked.len(), 2);
    assert!(linked.contains(&jhol.id));
    assert!(linked.contains(&extra.id));

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn edit_dish_updates_variants_addons_tags_and_logs_visibility_changes(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("edit-dish").await?;
    let momo = Dish::first_where(Dish::name.eq("Momo")).await?.expect("Momo is seeded");
    let food_id = momo.category_id;
    let variants = momo.ordered_variants().get().await?;
    let veg = variants
        .iter()
        .find(|variant| variant.name == "Veg")
        .expect("Veg option exists");
    let pork = variants
        .iter()
        .find(|variant| variant.name == "Pork")
        .expect("Pork option exists");
    let chicken = variants
        .iter()
        .find(|variant| variant.name == "Chicken")
        .expect("Chicken option exists");
    let jhol = Addon::first_where(Addon::name.eq("Jhol"))
        .await?
        .expect("Jhol is seeded");

    let addons = vec![
        json!({
            "id": jhol.id,
            "name": "Jhol (extra)",
            "price": 15,
            "offered": true,
        }),
        json!({
            "name": "Extra achar",
            "price": 20,
            "offered": true,
        }),
    ];

    app.post(format!("/admin/menu/{}", momo.id))
        .acting_as(&owner)
        .json(json!({
            "name": "Momo Deluxe",
            "category_id": food_id,
            "base_price": 0,
            "description": "New description",
            "tags": ["bestseller"],
            "sold_out": true,
            "hidden": true,
            "per_variant_photo": true,
            "per_variant_description": true,
            "variants": [
                {
                    "id": chicken.id,
                    "name": "Chicken",
                    "price": 230,
                    "sold_out": true
                },
                {
                    "id": veg.id,
                    "name": "Veg",
                    "price": 140,
                    "sold_out": true
                },
                {
                    "id": pork.id,
                    "name": "Pork",
                    "price": 200,
                    "sold_out": false
                },
                {
                    "name": "Jumbo",
                    "price": 300,
                    "sold_out": false
                }
            ],
            "addons": addons,
        }))
        .await
        .assert_redirect_to(format!("/admin/menu/{}", momo.id));

    let stored = Dish::find_or_fail(momo.id).await?;
    assert_eq!(stored.name, "Momo Deluxe");
    assert_eq!(stored.base_price, 140);
    assert_eq!(stored.description.as_deref(), Some("New description"));
    assert_eq!(stored.tags.0, vec!["bestseller"]);
    assert!(stored.sold_out);
    assert!(stored.hidden);
    assert!(stored.per_variant_photo);
    assert!(stored.per_variant_description);

    let updated_variants = stored.ordered_variants().get().await?;
    assert_eq!(
        updated_variants
            .iter()
            .map(|variant| (variant.name.as_str(), variant.price, variant.position))
            .collect::<Vec<_>>(),
        [
            ("Chicken", 230, 1),
            ("Veg", 140, 2),
            ("Pork", 200, 3),
            ("Jumbo", 300, 4)
        ]
    );
    assert!(updated_variants.iter().all(|variant| variant.name != "Buff"));
    assert!(updated_variants[0].sold_out);
    assert!(updated_variants[1].sold_out);

    assert!(Addon::first_where(Addon::name.eq("Chicken")).await?.is_none());
    let updated_jhol = Addon::find_or_fail(jhol.id).await?;
    assert_eq!(updated_jhol.name, "Jhol (extra)");
    assert_eq!(updated_jhol.price, 15);
    assert_eq!(Addon::query().count().await?, 2);

    let momo_links = stored.dish_addons().get().await?;
    assert_eq!(momo_links.len(), 2);
    let creamy = Dish::first_where(Dish::name.eq("Khimbo Creamy Noodles"))
        .await?
        .expect("Creamy Noodles is seeded");
    assert!(creamy.dish_addons().get().await?.is_empty());

    assert_eq!(DishVariant::query().count().await?, 30);
    let logs = ActivityLog::query().get().await?;
    assert_eq!(logs.iter().filter(|log| log.action == "menu.dish.sold_out").count(), 1);
    assert_eq!(logs.iter().filter(|log| log.action == "menu.dish.hidden").count(), 1);
    assert_eq!(
        logs.iter().filter(|log| log.action == "menu.variant.sold_out").count(),
        2
    );
    assert!(logs.iter().all(|log| log.user_id == owner.id));

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn prices_must_be_positive_integers_and_variant_dishes_use_variant_prices(
    app: Application,
) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("price-validation").await?;
    let food = Category::first_where(Category::name.eq("Food"))
        .await?
        .expect("Food is seeded");

    app.post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "Zero price",
            "category_id": food.id,
            "base_price": 0,
            "variants": [],
        }))
        .await
        .assert_invalid(&["base_price"]);

    app.post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "Zero option",
            "category_id": food.id,
            "variants": [{ "name": "Small", "price": 0 }],
        }))
        .await
        .assert_invalid(&["variants.0.price"]);

    app.post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "Negative option",
            "category_id": food.id,
            "variants": [{ "name": "Small", "price": -50 }],
        }))
        .await
        .assert_invalid(&["variants.0.price"]);

    app.post("/admin/menu")
        .acting_as(&owner)
        .form([
            ("name".to_owned(), "Fractional price".to_owned()),
            ("category_id".to_owned(), food.id.to_string()),
            ("base_price".to_owned(), "12.5".to_owned()),
        ])
        .await
        .assert_invalid(&["base_price"]);

    assert!(Dish::first_where(Dish::name.eq("Zero price")).await?.is_none());
    assert!(Dish::first_where(Dish::name.eq("Zero option")).await?.is_none());
    assert!(Dish::first_where(Dish::name.eq("Fractional price")).await?.is_none());

    // A dish with variants needs no base price: its cheapest option becomes the base.
    let response = app
        .post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "Variant priced dish",
            "category_id": food.id,
            "variants": [
                { "name": "Regular", "price": 120 },
                { "name": "Large", "price": 180 }
            ],
        }))
        .await;

    let dish = Dish::first_where(Dish::name.eq("Variant priced dish"))
        .await?
        .expect("variant dish exists");
    assert_eq!(dish.base_price, 120);
    response.assert_redirect_to(format!("/admin/menu/{}", dish.id));

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn uploads_reject_non_images_and_files_over_five_megabytes(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("upload-validation").await?;
    let fulki = Dish::first_where(Dish::name.eq("Fulki"))
        .await?
        .expect("Fulki is seeded");

    app.post(format!("/admin/menu/{}", fulki.id))
        .acting_as(&owner)
        .attach("photo", Attachment::from_data("this is not an image", "fake.png"))
        .form(form_fields(&fulki))
        .await
        .assert_invalid(&["photo"]);

    let mut bytes = Cursor::new(Vec::new());
    DynamicImage::ImageRgb8(RgbImage::from_pixel(1400, 1400, Rgb([10, 20, 30])))
        .write_to(&mut bytes, ImageFormat::Bmp)
        .map_err(|error| laravel::Error::msg(error.to_string()))?;
    let big_bmp = bytes.into_inner();
    assert!(big_bmp.len() > 5 * 1024 * 1024);

    app.post(format!("/admin/menu/{}", fulki.id))
        .acting_as(&owner)
        .attach("photo", Attachment::from_data(big_bmp, "too-big.bmp"))
        .form(form_fields(&fulki))
        .await
        .assert_invalid(&["photo"]);

    assert_eq!(Dish::find_or_fail(fulki.id).await?.photo, None);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn dish_photo_is_resized_and_saved_as_webp_on_the_public_disk(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let disk = storage::fake("public")?;
    let owner = admin("dish-photo").await?;
    let fulki = Dish::first_where(Dish::name.eq("Fulki"))
        .await?
        .expect("Fulki is seeded");

    app.post(format!("/admin/menu/{}", fulki.id))
        .acting_as(&owner)
        .attach("photo", Attachment::fake_image("dish.png", 2000, 1000))
        .form(form_fields(&fulki))
        .await
        .assert_redirect_to(format!("/admin/menu/{}", fulki.id));

    let updated = Dish::find_or_fail(fulki.id).await?;
    let path = updated.photo.clone().expect("photo path was saved");
    assert!(path.starts_with("dishes/"));
    assert!(path.ends_with(".webp"));
    disk.assert_exists(&path).await;

    let stored = storage::disk("public")?.get(&path).await?;
    let image = image::load_from_memory(&stored).map_err(|error| laravel::Error::msg(error.to_string()))?;
    assert_eq!((image.width(), image.height()), (1200, 600));

    let mut remove_fields = form_fields(&updated);
    remove_fields.push(("remove_photo".to_owned(), "1".to_owned()));
    app.post(format!("/admin/menu/{}", fulki.id))
        .acting_as(&owner)
        .form(remove_fields)
        .await
        .assert_redirect_to(format!("/admin/menu/{}", fulki.id));

    let removed = Dish::find_or_fail(fulki.id).await?;
    assert_eq!(removed.photo, None);
    disk.assert_missing(&path).await;

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn variant_photo_upload_is_saved_as_webp(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let disk = storage::fake("public")?;
    let owner = admin("variant-photo").await?;
    let food = Category::first_where(Category::name.eq("Food"))
        .await?
        .expect("Food is seeded");

    app.post("/admin/menu")
        .acting_as(&owner)
        .json(json!({
            "name": "Photo option dish",
            "category_id": food.id,
            "variants": [{ "name": "Regular", "price": 100 }],
        }))
        .await;

    let dish = Dish::first_where(Dish::name.eq("Photo option dish"))
        .await?
        .expect("dish exists");
    let variant = dish
        .ordered_variants()
        .get()
        .await?
        .into_iter()
        .next()
        .expect("variant exists");

    let fields = vec![
        ("name".to_owned(), dish.name.clone()),
        ("category_id".to_owned(), dish.category_id.to_string()),
        ("base_price".to_owned(), "100".to_owned()),
        ("variants[0][id]".to_owned(), variant.id.to_string()),
        ("variants[0][name]".to_owned(), "Regular".to_owned()),
        ("variants[0][price]".to_owned(), "100".to_owned()),
        ("variants[0][sold_out]".to_owned(), "0".to_owned()),
    ];

    app.post(format!("/admin/menu/{}", dish.id))
        .acting_as(&owner)
        .attach("variants[0][photo]", Attachment::fake_image("option.png", 300, 200))
        .form(fields)
        .await
        .assert_redirect_to(format!("/admin/menu/{}", dish.id));

    let updated_variant = DishVariant::find_or_fail(variant.id).await?;
    let path = updated_variant.photo.expect("variant photo saved");
    assert!(path.ends_with(".webp"));
    disk.assert_exists(&path).await;

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn only_admin_can_open_and_save_the_dish_editor(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("dish-editor-admin").await?;
    let front = staff("dish-editor-front", Role::Front).await?;
    let kitchen = staff("dish-editor-kitchen", Role::Kitchen).await?;
    let momo = Dish::first_where(Dish::name.eq("Momo")).await?.expect("Momo is seeded");

    for path in ["/admin/menu/create", &format!("/admin/menu/{}", momo.id)] {
        app.get(path).await.assert_redirect_to("/staff/login");
        app.get(path).acting_as(&front).await.assert_forbidden();
        app.get(path).acting_as(&kitchen).await.assert_forbidden();
        app.get(path).acting_as(&owner).await.assert_ok().assert_inertia();
    }

    app.get("/admin/menu/create")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/DishEditor");
    app.get(format!("/admin/menu/{}", momo.id))
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/DishEditor");

    app.post("/admin/menu")
        .acting_as(&front)
        .json(json!({ "name": "Nope", "category_id": momo.category_id, "base_price": 100 }))
        .await
        .assert_forbidden();
    app.post(format!("/admin/menu/{}", momo.id))
        .acting_as(&kitchen)
        .json(json!({ "name": "Nope", "category_id": momo.category_id, "base_price": 100 }))
        .await
        .assert_forbidden();

    assert!(Dish::first_where(Dish::name.eq("Nope")).await?.is_none());
    assert_eq!(Dish::find_or_fail(momo.id).await?.name, "Momo");

    Ok(())
}
