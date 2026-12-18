use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("settings", |table| {
            table.id();
            table.string("key");
            table.json("value").default("{}");
            table.unique(["key"]);
        })
        .await
}
