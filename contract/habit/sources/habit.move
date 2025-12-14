/*
/// Module: habit
module habit::habit;
*/

// For Move coding conventions, see
// https://docs.iota.org/developer/iota-101/move-overview/conventions

// IOTA Proof-of-Habit
// Simple, on-chain habit tracking using IOTA Move object model



module habit::habit_manager {
    use std::string::String;
    use iota::event;

    /// One Habit object per user
    public struct Habit has key, store {  // Added 'store' here
        id: iota::object::UID,
        owner: address,
        name: String,
        streak: u64,
        last_checkin_day: u64,
        level: u8,
    }

    /// Event emitted on every successful check-in
    public struct CheckInEvent has copy, drop {
        user: address,
        streak: u64,
        level: u8,
    }

    /// Create a new habit and publish it to the caller (owner).
    public entry fun create_habit(name: String, ctx: &mut TxContext) {
        let owner = iota::tx_context::sender(ctx);

        iota::transfer::public_transfer(Habit {
            id: iota::object::new(ctx),
            owner,
            name,
            streak: 0,
            last_checkin_day: 0,
            level: 1,
        }, owner);
    }

    /// Daily check-in: `current_day` is an integer day counter (e.g. unix_day)
    public entry fun check_in(habit: &mut Habit, current_day: u64, ctx: &mut TxContext) {
        // ownership and double-check prevention
        assert!(habit.owner == iota::tx_context::sender(ctx), 0);
        assert!(current_day > habit.last_checkin_day, 1);

        if (habit.last_checkin_day + 1 == current_day) {
            habit.streak = habit.streak + 1;
        } else {
            habit.streak = 1;
        };

        habit.last_checkin_day = current_day;

        // Simple level up rule: every 7 streaks
        if (habit.streak % 7 == 0) {
            habit.level = habit.level + 1;
        };

        event::emit(CheckInEvent {
            user: habit.owner,
            streak: habit.streak,
            level: habit.level,
        });
    }

    /// Read-only helpers
    public fun get_streak(habit: &Habit): u64 { habit.streak }
    public fun get_level(habit: &Habit): u8 { habit.level }
    public fun get_owner(habit: &Habit): address { habit.owner }
}
