use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("combo_items", |table| {
            table.id();
            table
                .foreign_id("combo_id")
                .references("combos")
                .cascade_on_delete();
            table
                .foreign_id("dish_id")
                .nullable()
                .references("dishes")
                .cascade_on_delete();
            table
                .foreign_id("variant_id")
                .nullable()
                .references("dish_variants")
                .cascade_on_delete();
            table.integer("quantity").default(1);
        })
        .await
}
