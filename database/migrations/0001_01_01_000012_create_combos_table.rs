use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("combos", |table| {
            table.id();
            table.string("name");
            table.big_integer("price");
            table.boolean("hidden").default(false);
        })
        .await
}
