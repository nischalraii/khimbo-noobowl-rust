use laravel::auth::Authenticate;
use laravel::prelude::*;

use crate::http::handlers::{admin, dev_kit, kitchen, staff, welcome};
use crate::http::middleware::require_role;
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/dev/kit", dev_kit::show);
    route.post("/dev/kit/broadcast", dev_kit::broadcast);

    route.get("/staff/login", staff::auth::show_login);
    route.post("/staff/login", staff::auth::login);
    route
        .post("/staff/logout", staff::auth::logout)
        .middleware(Authenticate);

    route
        .prefix("/staff")
        .middleware((Authenticate, require_role(Role::Front)))
        .group(|route| {
            route.get("/live", staff::live::show);
        });

    route
        .prefix("/kitchen")
        .middleware((Authenticate, require_role(Role::Kitchen)))
        .group(|route| {
            route.get("/", kitchen::show);
        });

    route
        .prefix("/admin")
        .middleware((Authenticate, require_role(Role::Admin)))
        .group(|route| {
            route.get("/", admin::show);
            route.get("/menu", admin::menu::show);
            route.get("/menu/categories", admin::menu::categories_show);
            route.post("/menu/categories", admin::menu::category_store);
            route.post("/menu/categories/reorder", admin::menu::category_reorder);
            route.post("/menu/categories/{category}/rename", admin::menu::category_rename);
            route.post("/menu/categories/{category}/hidden", admin::menu::category_hidden);
            route.post("/menu/categories/{category}/dishes/reorder", admin::menu::dish_reorder);
            route.post("/menu/dishes/{dish}/hidden", admin::menu::dish_hidden);
            route.post("/menu/dishes/{dish}/sold-out", admin::menu::dish_sold_out);
            route.get("/menu/create", admin::dish::create_show);
            route.post("/menu", admin::dish::store);
            route.get("/menu/{dish}", admin::dish::show);
            route.post("/menu/{dish}", admin::dish::update);
            route.get("/settings", admin::settings::show);
            route.post("/settings", admin::settings::update);
        });

    route.fallback(async || laravel::abort(404));
}
