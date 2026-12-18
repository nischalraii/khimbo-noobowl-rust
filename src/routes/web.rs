use laravel::prelude::*;

use crate::http::handlers::{dev_kit, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/dev/kit", dev_kit::show);
    route.post("/dev/kit/broadcast", dev_kit::broadcast);

    route.fallback(async || laravel::abort(404));
}
