"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.triggerNativeNotification = void 0;
const child_process_1 = require("child_process");
const os_1 = __importDefault(require("os"));
/**
 * Triggers a native OS notification.
 * Uses AppleScript on macOS, PowerShell on Windows.
 * Does not throw errors, to prevent crashing the proxy.
 */
const triggerNativeNotification = (title, message) => {
    const platform = os_1.default.platform();
    try {
        if (platform === 'darwin') {
            // macOS: Use AppleScript for a system notification
            const script = `osascript -e 'display notification "${message}" with title "${title}" sound name "Basso"'`;
            (0, child_process_1.exec)(script, (err) => {
                if (err)
                    console.error('[AegisMCP] Failed to trigger macOS notification:', err);
            });
        }
        else if (platform === 'win32') {
            // Windows: Use PowerShell to display a MessageBox (Toast notifications are complex from generic Node processes without extra dependencies)
            // We use PresentationFramework for a reliable MessageBox alert
            const script = `powershell.exe -WindowStyle Hidden -Command "Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('${message}', '${title}', 'OK', 'Warning')"`;
            (0, child_process_1.exec)(script, (err) => {
                if (err)
                    console.error('[AegisMCP] Failed to trigger Windows notification:', err);
            });
        }
        else if (platform === 'linux') {
            // Linux: Try to use notify-send (common on most desktop environments)
            const script = `notify-send "${title}" "${message}" -u critical`;
            (0, child_process_1.exec)(script, (err) => {
                if (err)
                    console.error('[AegisMCP] Failed to trigger Linux notification (notify-send might not be installed):', err);
            });
        }
        else {
            console.warn(`[AegisMCP] OS notification not supported on platform: ${platform}`);
        }
    }
    catch (err) {
        console.error('[AegisMCP] Unexpected error while triggering native notification:', err);
    }
};
exports.triggerNativeNotification = triggerNativeNotification;
