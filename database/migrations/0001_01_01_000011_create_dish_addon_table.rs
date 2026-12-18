use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("dish_addon", |table| {
            table.id();
            table
                .foreign_id("dish_id")
                .references("dishes")
                .cascade_on_delete();
            table
                .foreign_id("addon_id")
                .references("addons")
                .cascade_on_delete();

            table.unique(["dish_id", "addon_id"]);
        })
        .await
}
