use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    Admin,
    Front,
    Kitchen,
}

impl Role {
    pub const fn home_path(self) -> &'static str {
        match self {
            Role::Admin => "/admin",
            Role::Front => "/staff/live",
            Role::Kitchen => "/kitchen",
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Role::Admin => "Admin",
            Role::Front => "Front",
            Role::Kitchen => "Kitchen",
        }
    }

    pub const fn allows(self, required: Role) -> bool {
        match required {
            Role::Admin => matches!(self, Role::Admin),
            Role::Front => matches!(self, Role::Admin | Role::Front),
            Role::Kitchen => true,
        }
    }
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    #[auth(username)]
    pub username: String,
    #[serde(skip)]
    pub password: PasswordHash,
    pub role: Role,
    #[default]
    pub active: bool,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            username: fake.unique().user_name(),
            password: "password",
            role: Role::Front,
            active: true,
        })
    }
}
