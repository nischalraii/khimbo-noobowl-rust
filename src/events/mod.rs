use laravel::event::Event;

#[derive(Event)]
pub struct ExampleEvent {
    pub id: u64,
}

/// Dev-only smoke test broadcast from /dev/kit.
#[derive(Event)]
#[event(broadcast(private = "dev.test", immediately))]
pub struct TestBroadcast {
    pub message: String,
}
