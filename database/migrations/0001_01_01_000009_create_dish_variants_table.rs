use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("dish_variants", |table| {
            table.id();
            table
                .foreign_id("dish_id")
                .references("dishes")
                .cascade_on_delete();
            table.string("name");
            table.big_integer("price");
            table.string("photo").nullable();
            table.text("description").nullable();
            table.boolean("sold_out").default(false);
            table.integer("position").default(0);

            table.unique(["dish_id", "name"]);
            table.index(["dish_id", "position"]);
        })
        .await
}
