use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::Duration;

use tauri::Emitter;
use tauri_plugin_updater::{Update, Updater, UpdaterExt};
use url::Url;

use crate::events;

// Floating pointers mirroring the stable endpoints in tauri.conf.json, but
// published only for prerelease (beta/dev) builds — see
// scripts/mirror-release.ps1 and build-and-release.bat. Kept out of the
// static config so stable users never resolve against them.
const BETA_ENDPOINTS: &[&str] = &[
    "https://github.com/WyrmStudios/FrameForge/releases/download/latest-beta/latest.json",
    "https://codeberg.org/Sikewyrm/FrameForge/releases/download/latest-beta/latest.json",
    "https://gitlab.com/api/v4/projects/WyrmStudios%2FFrameForge/packages/generic/frameforge/latest-beta/latest.json",
];

/// Metadata fetch (latest.json) is a few KB — if this hangs, the host is unreachable.
const CHECK_TIMEOUT: Duration = Duration::from_secs(30);
/// Installer download — generous for a slow connection, but guarantees the
/// "Installing…" badge can never hang forever with zero feedback (the original bug:
/// `download_and_install` had no timeout, so a stalled connection left the returned
/// future pending indefinitely — neither resolving nor rejecting).
const INSTALL_TIMEOUT: Duration = Duration::from_secs(600);

#[derive(Clone, serde::Serialize)]
struct UpdateProgressPayload {
    downloaded: u64,
    total: Option<u64>,
}

fn build_updater(app: &tauri::AppHandle, beta: bool) -> Result<Updater, String> {
    let builder = app.updater_builder();
    if beta {
        let endpoints = BETA_ENDPOINTS
            .iter()
            .map(|u| Url::parse(u).map_err(|e| e.to_string()))
            .collect::<Result<Vec<_>, _>>()?;
        builder
            .endpoints(endpoints)
            .map_err(|e| e.to_string())?
            .build()
            .map_err(|e| e.to_string())
    } else {
        builder.build().map_err(|e| e.to_string())
    }
}

async fn check(app: &tauri::AppHandle, beta: bool) -> Result<Option<Update>, String> {
    let updater = build_updater(app, beta)?;
    tokio::time::timeout(CHECK_TIMEOUT, updater.check())
        .await
        .map_err(|_| "Update check timed out — check your network connection and try again.".to_string())?
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) async fn check_for_update(app: tauri::AppHandle, beta: bool) -> Result<Option<String>, String> {
    Ok(check(&app, beta).await?.map(|update| update.version))
}

#[tauri::command]
pub(crate) async fn install_update(app: tauri::AppHandle, beta: bool) -> Result<(), String> {
    let Some(update) = check(&app, beta).await? else {
        return Ok(());
    };

    let downloaded = Arc::new(AtomicU64::new(0));
    let progress_app = app.clone();

    let download = update.download_and_install(
        move |chunk_len, total| {
            let so_far = downloaded.fetch_add(chunk_len as u64, Ordering::Relaxed) + chunk_len as u64;
            let _ = progress_app.emit(
                events::UPDATE_PROGRESS,
                UpdateProgressPayload { downloaded: so_far, total },
            );
        },
        || {},
    );

    tokio::time::timeout(INSTALL_TIMEOUT, download)
        .await
        .map_err(|_| "Update download timed out — check your network connection and try again.".to_string())?
        .map_err(|e| e.to_string())?;

    app.restart();
}
