use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("activity_logs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().restrict_on_delete();
            table.string("action");
            table.string("subject_type").nullable();
            table.big_integer("subject_id").nullable();
            table.json("details").default("{}");
            table.boolean("back_entered").default(false);
            table.timestamp("created_at");

            table.index(["user_id", "created_at"]);
            table.index(["action", "created_at"]);
            table.index("created_at");
        })
        .await
}
