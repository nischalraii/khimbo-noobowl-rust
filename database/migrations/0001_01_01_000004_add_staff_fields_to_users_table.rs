use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("username").nullable();
            table.string("role").nullable();
            table.boolean("active").default(true);
        })
        .await?;

    tx.query(
        "UPDATE users SET username = 'user_' || id, role = 'admin' WHERE username IS NULL",
    )
    .statement()
    .await?;

    tx.schema()
        .alter("users", |table| {
            table.string("username").change();
            table
                .enumeration("role", ["admin", "front", "kitchen"])
                .change();
            table.unique(["username"]);
            table.drop_unique(["email"]);
            table.drop_column(["email", "email_verified_at"]);
        })
        .await?;

    Ok(())
}
