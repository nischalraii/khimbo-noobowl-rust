use app::models::{ActivityLog, Category, Dish, Role, User};
use app::services::Menu;
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::json;

fn app_with_seed_admin() -> Application {
    app::testing::configure()
        .with_env("SEED_ADMIN_USERNAME", "menu-admin-lists-owner")
        .with_env("SEED_ADMIN_PASSWORD", "menu-admin-lists-password")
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

#[laravel::test(app = app_with_seed_admin)]
async fn reordering_categories_persists_positions(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("reorder-categories").await?;
    let categories = Menu::all_categories().await?;
    let ids: Vec<u64> = categories.iter().map(|category| category.id).collect();
    let mut reversed = ids.clone();
    reversed.reverse();

    app.post("/admin/menu/categories/reorder")
        .acting_as(&owner)
        .json(json!({ "ids": reversed }))
        .await
        .assert_redirect_to("/admin/menu/categories");

    let stored = Menu::all_categories().await?;
    let names: Vec<&str> = stored.iter().map(|category| category.name.as_str()).collect();
    assert_eq!(
        names,
        [
            "New arrivals",
            "Mocktails",
            "Cold drinks",
            "Hot drinks",
            "Snacks",
            "Food",
        ]
    );
    for (index, category) in stored.iter().enumerate() {
        assert_eq!(category.position, index as i64 + 1);
    }

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn reordering_dishes_persists_positions_within_a_category(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("reorder-dishes").await?;
    let food = Category::first_where(Category::name.eq("Food"))
        .await?
        .expect("Food category is seeded");
    let mut dishes = food.ordered_dishes().get().await?;
    let mut ids: Vec<u64> = dishes.iter().map(|dish| dish.id).collect();
    ids.reverse();

    app.post(format!("/admin/menu/categories/{}/dishes/reorder", food.id))
        .acting_as(&owner)
        .json(json!({ "ids": ids }))
        .await
        .assert_redirect_to("/admin/menu");

    let stored = food.ordered_dishes().get().await?;
    let names: Vec<&str> = stored.iter().map(|dish| dish.name.as_str()).collect();
    assert_eq!(
        names,
        [
            "Kothey Momo",
            "Chowmein",
            "Momo",
            "Thukpa",
            "Current Sukuti",
            "Keema Noodle",
        ]
    );
    for (index, dish) in stored.iter().enumerate() {
        assert_eq!(dish.position, index as i64 + 1);
    }

    // Reloading still gives the persisted order.
    dishes = food.ordered_dishes().get().await?;
    assert_eq!(dishes.first().map(|dish| dish.name.as_str()), Some("Kothey Momo"));

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn categories_can_be_added_renamed_and_hidden(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("category-crud").await?;

    app.post("/admin/menu/categories")
        .acting_as(&owner)
        .json(json!({ "name": "  Desserts  " }))
        .await
        .assert_redirect_to("/admin/menu/categories");

    let added = Category::first_where(Category::name.eq("Desserts"))
        .await?
        .expect("new category exists");
    assert!(!added.hidden);
    assert_eq!(added.position, 7);

    app.post(format!("/admin/menu/categories/{}/rename", added.id))
        .acting_as(&owner)
        .json(json!({ "name": "Sweet things" }))
        .await
        .assert_redirect_to("/admin/menu/categories");
    let renamed = Category::find_or_fail(added.id).await?;
    assert_eq!(renamed.name, "Sweet things");

    app.post(format!("/admin/menu/categories/{}/hidden", added.id))
        .acting_as(&owner)
        .json(json!({ "hidden": true }))
        .await
        .assert_redirect_to("/admin/menu/categories");
    let hidden = Category::find_or_fail(added.id).await?;
    assert!(hidden.hidden);

    let logs = ActivityLog::query().get().await?;
    assert_eq!(logs.len(), 1);
    assert_eq!(logs[0].user_id, owner.id);
    assert_eq!(logs[0].action, "menu.category.hidden");
    assert_eq!(logs[0].subject_type.as_deref(), Some("category"));
    assert_eq!(logs[0].subject_id, Some(added.id));
    assert_eq!(logs[0].details["to"], true);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn blank_category_names_are_rejected(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("category-blank").await?;

    app.post("/admin/menu/categories")
        .acting_as(&owner)
        .json(json!({ "name": "   " }))
        .await
        .assert_invalid(&["name"]);

    assert_eq!(Category::query().count().await?, 6);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn sold_out_and_hide_changes_are_logged(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("dish-toggles").await?;
    let momo = Dish::first_where(Dish::name.eq("Momo")).await?.expect("Momo is seeded");

    app.post(format!("/admin/menu/dishes/{}/sold-out", momo.id))
        .acting_as(&owner)
        .json(json!({ "sold_out": true }))
        .await
        .assert_redirect_to("/admin/menu");
    let sold_out = Dish::find_or_fail(momo.id).await?;
    assert!(sold_out.sold_out);

    app.post(format!("/admin/menu/dishes/{}/hidden", momo.id))
        .acting_as(&owner)
        .json(json!({ "hidden": true }))
        .await
        .assert_redirect_to("/admin/menu");
    let hidden = Dish::find_or_fail(momo.id).await?;
    assert!(hidden.hidden);

    let logs = ActivityLog::query().get().await?;
    assert_eq!(logs.len(), 2);

    let sold_out_log = logs
        .iter()
        .find(|log| log.action == "menu.dish.sold_out")
        .expect("sold-out change was logged");
    assert_eq!(sold_out_log.user_id, owner.id);
    assert_eq!(sold_out_log.subject_type.as_deref(), Some("dish"));
    assert_eq!(sold_out_log.subject_id, Some(momo.id));
    assert_eq!(sold_out_log.details["to"], true);

    let hidden_log = logs
        .iter()
        .find(|log| log.action == "menu.dish.hidden")
        .expect("hide change was logged");
    assert_eq!(hidden_log.user_id, owner.id);
    assert_eq!(hidden_log.subject_type.as_deref(), Some("dish"));
    assert_eq!(hidden_log.subject_id, Some(momo.id));
    assert_eq!(hidden_log.details["to"], true);

    // Setting the same value again does not add a duplicate log.
    app.post(format!("/admin/menu/dishes/{}/sold-out", momo.id))
        .acting_as(&owner)
        .json(json!({ "sold_out": true }))
        .await
        .assert_redirect_to("/admin/menu");
    assert_eq!(ActivityLog::query().count().await?, 2);

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn hidden_categories_and_dishes_never_appear_on_the_public_menu(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("public-visibility").await?;
    let snacks = Category::first_where(Category::name.eq("Snacks"))
        .await?
        .expect("Snacks category is seeded");
    let fulki = Dish::first_where(Dish::name.eq("Fulki"))
        .await?
        .expect("Fulki is seeded");
    let chatpate = Dish::first_where(Dish::name.eq("Chatpate"))
        .await?
        .expect("Chatpate is seeded");

    app.post(format!("/admin/menu/dishes/{}/hidden", fulki.id))
        .acting_as(&owner)
        .json(json!({ "hidden": true }))
        .await
        .assert_redirect_to("/admin/menu");
    app.post(format!("/admin/menu/categories/{}/hidden", snacks.id))
        .acting_as(&owner)
        .json(json!({ "hidden": true }))
        .await
        .assert_redirect_to("/admin/menu/categories");

    let public_categories = Menu::public_categories().await?;
    assert!(public_categories.iter().all(|category| category.id != snacks.id));

    for category in &public_categories {
        let dishes = Menu::public_dishes(category).await?;
        assert!(dishes.iter().all(|dish| !dish.hidden));
        assert!(dishes.iter().all(|dish| dish.id != fulki.id));
        assert!(dishes.iter().all(|dish| dish.id != chatpate.id));
    }

    let public_menu = Menu::public_menu().await?;
    assert_eq!(public_menu.len(), 5);
    assert!(public_menu.iter().all(|entry| entry.category.id != snacks.id));

    // Hidden dishes still stay hidden even if their category is shown again.
    app.post(format!("/admin/menu/categories/{}/hidden", snacks.id))
        .acting_as(&owner)
        .json(json!({ "hidden": false }))
        .await
        .assert_redirect_to("/admin/menu/categories");

    let public_menu = Menu::public_menu().await?;
    let snacks_public = public_menu
        .iter()
        .find(|entry| entry.category.id == snacks.id)
        .expect("Snacks is public again");
    let public_dish_names: Vec<&str> = snacks_public.dishes.iter().map(|dish| dish.name.as_str()).collect();
    assert!(!public_dish_names.contains(&"Fulki"));
    assert!(public_dish_names.contains(&"Chatpate"));

    Ok(())
}

#[laravel::test(app = app_with_seed_admin)]
async fn only_admin_can_open_the_menu_admin_pages(app: Application) -> laravel::Result<()> {
    app::seeders::database().await?;
    let owner = admin("menu-pages-admin").await?;
    let front = staff("menu-pages-front", Role::Front).await?;
    let kitchen = staff("menu-pages-kitchen", Role::Kitchen).await?;

    for path in ["/admin/menu", "/admin/menu/categories"] {
        app.get(path).await.assert_redirect_to("/staff/login");
        app.get(path).acting_as(&front).await.assert_forbidden();
        app.get(path).acting_as(&kitchen).await.assert_forbidden();
        app.get(path).acting_as(&owner).await.assert_ok().assert_inertia();
    }

    app.get("/admin/menu")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Menu");
    app.get("/admin/menu/categories")
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Categories");

    // Mutations are admin-only too.
    let category = Category::first_where(Category::name.eq("Food"))
        .await?
        .expect("Food is seeded");
    app.post("/admin/menu/categories")
        .acting_as(&front)
        .json(json!({ "name": "Not allowed" }))
        .await
        .assert_forbidden();
    app.post(format!("/admin/menu/categories/{}/rename", category.id))
        .acting_as(&kitchen)
        .json(json!({ "name": "Not allowed" }))
        .await
        .assert_forbidden();
    app.post("/admin/menu/categories/reorder")
        .acting_as(&front)
        .json(json!({ "ids": [category.id] }))
        .await
        .assert_forbidden();

    assert_eq!(Category::query().count().await?, 6);
    assert_eq!(Category::find_or_fail(category.id).await?.name, "Food");

    Ok(())
}
