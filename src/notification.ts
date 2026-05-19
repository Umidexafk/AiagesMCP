import { exec, spawn } from 'child_process';
import os from 'os';

/**
 * Triggers a native OS notification.
 * Uses AppleScript on macOS, PowerShell on Windows, notify-send on Linux.
 * All processes are fully detached and non-blocking.
 */
export const triggerNativeNotification = (title: string, message: string) => {
  const platform = os.platform();

  try {
    if (platform === 'darwin') {
      // macOS: Use osascript for a system notification
      const script = `osascript -e 'display notification "${message}" with title "${title}" sound name "Basso"'`;
      exec(script, (err) => {
        if (err) console.error('[AegisMCP] Failed to trigger macOS notification:', err);
      });
    } else if (platform === 'win32') {
      // Windows: Spawn a fully detached PowerShell process for a non-blocking toast
      // Using Start-Process ensures the MessageBox runs in its own window and doesn't block Node
      const ps = spawn('powershell.exe', [
        '-WindowStyle', 'Hidden',
        '-Command',
        `Start-Process powershell -ArgumentList '-WindowStyle Hidden -Command "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show(''${message}'', ''${title}'', ''OK'', ''Warning'')"' -WindowStyle Hidden`
      ], {
        detached: true,
        stdio: 'ignore',
      });
      ps.unref(); // Fully detach — Node will NOT wait for this process
    } else if (platform === 'linux') {
      // Linux: notify-send (non-blocking by default)
      exec(`notify-send "${title}" "${message}" -u critical`, (err) => {
        if (err) console.error('[AegisMCP] Failed to trigger Linux notification:', err);
      });
    } else {
      console.warn(`[AegisMCP] OS notification not supported on platform: ${platform}`);
    }
  } catch (err) {
    console.error('[AegisMCP] Unexpected error while triggering native notification:', err);
  }
};
