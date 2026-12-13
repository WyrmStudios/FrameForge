use std::collections::HashMap;
use tauri::State;

use crate::app_state::{AppState, CorrectionEntry};
use crate::db;
use crate::db::{QuantityChange, SnapshotPoint, TrackedItem};

#[tauri::command]
pub(crate) fn get_change_log(state: State<AppState>, limit: i64) -> Result<Vec<QuantityChange>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let ignored_paths: std::collections::HashSet<&str> = state.corrections.iter()
        .filter(|(_, correction)| correction.category.as_deref() == Some("Ignored"))
        .map(|(path, _)| path.as_str())
        .collect();
    let extra_names = state.extra_names.lock().map_err(|e| e.to_string())?.clone();
    db::get_quantity_changes(&conn, limit)
        .map(|changes| changes.into_iter()
            .filter(|change| !ignored_paths.contains(change.unique_name.as_str()))
            .map(|change| name_raw_change(change, &state.corrections, &extra_names))
            .collect())
        .map_err(|e| e.to_string())
}

/// A row recorded before its item had a name carries the last path segment.
/// Such a row is named now if a name has been learned since. Catalogue items
/// are left alone because the frontend already prefers the catalogue name.
fn name_raw_change(
    mut change: QuantityChange,
    corrections: &HashMap<String, CorrectionEntry>,
    extra_names: &HashMap<String, String>,
) -> QuantityChange {
    if change.unique_name.rsplit('/').next() != Some(change.item_name.as_str()) {
        return change;
    }
    let known = corrections
        .get(&change.unique_name)
        .and_then(|c| c.name.clone())
        .filter(|n| !n.is_empty())
        .or_else(|| extra_names.get(&change.unique_name).cloned());
    if let Some(name) = known {
        change.item_name = name;
    }
    change
}

#[cfg(test)]
mod tests {
    use super::*;

    fn change(unique_name: &str, item_name: &str) -> QuantityChange {
        QuantityChange {
            id: 1,
            unique_name: unique_name.into(),
            item_name: item_name.into(),
            old_qty: 0,
            new_qty: 1,
            delta: 1,
            timestamp: 0,
            rank: None,
        }
    }

    #[test]
    fn rows_stored_under_a_raw_path_segment_take_the_name_learned_since() {
        const MEDALLION: &str = "/Lotus/Types/Gameplay/TauHighMoon/Pickups/HMSyndicateMedallionA";
        const UNKNOWN: &str = "/Lotus/Types/Items/Unknown/SomethingNew";
        let extra = HashMap::from([(MEDALLION.to_string(), "Coleoptera Lashalus".to_string())]);
        let none = HashMap::new();

        assert_eq!(
            name_raw_change(change(MEDALLION, "HMSyndicateMedallionA"), &none, &extra).item_name,
            "Coleoptera Lashalus"
        );
        // A name stored at the time stays, even where the tables now differ.
        assert_eq!(
            name_raw_change(change(MEDALLION, "Old Name"), &none, &extra).item_name,
            "Old Name"
        );
        assert_eq!(
            name_raw_change(change(UNKNOWN, "SomethingNew"), &none, &extra).item_name,
            "SomethingNew"
        );
    }
}

// ─── Tracked items / snapshots ───────────────────────────────────────────────

#[tauri::command]
pub(crate) fn get_tracked_items(state: State<AppState>) -> Result<Vec<TrackedItem>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    db::get_tracked_items(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) fn add_tracked_item(state: State<AppState>, unique_name: String, display_name: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    db::add_tracked_item(&conn, &unique_name, &display_name).map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) fn remove_tracked_item(state: State<AppState>, unique_name: String) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    db::remove_tracked_item(&conn, &unique_name).map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) fn get_item_snapshots(state: State<AppState>, unique_name: String, days: Option<u32>) -> Result<Vec<SnapshotPoint>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    db::get_snapshots(&conn, &unique_name, days).map_err(|e| e.to_string())
}
