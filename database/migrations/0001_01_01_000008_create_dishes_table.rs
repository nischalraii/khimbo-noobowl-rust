use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("dishes", |table| {
            table.id();
            table
                .foreign_id("category_id")
                .references("categories")
                .cascade_on_delete();
            table.string("name");
            table.string("slug").unique();
            table.big_integer("base_price");
            table.text("description").nullable();
            table.string("photo").nullable();
            table.json("tags").default("[]");
            table.boolean("sold_out").default(false);
            table.boolean("hidden").default(false);
            table.integer("position").default(0);
            table.boolean("per_variant_photo").default(false);
            table.boolean("per_variant_description").default(false);

            table.index(["category_id", "position"]);
        })
        .await
}
