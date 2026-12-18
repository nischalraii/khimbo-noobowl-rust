use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("name");
            table.integer("position").default(0);
            table.boolean("hidden").default(false);

            table.index("position");
        })
        .await
}
