using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("PUBG Measure Distance")]
[assembly: AssemblyDescription("PUBG Measure Distance - Offline Mortar Rangefinder")]
[assembly: AssemblyProduct("PUBG Measure Distance")]
[assembly: AssemblyVersion("2.0.1.0")]
[assembly: AssemblyFileVersion("2.0.1.0")]

namespace PubgMortarLauncher
{
    static class Program
    {
        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        [STAThread]
        static void Main()
        {
            try
            {
                SetProcessDPIAware();
            }
            catch
            {
                // 忽略旧系统异常
            }

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string indexPath = Path.Combine(baseDir, "index.html");

            if (!File.Exists(indexPath))
            {
                MessageBox.Show(
                    "未在软件目录找到离线核心页面 index.html：\n" + indexPath,
                    "PUBG Measure Distance - 启动错误",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            string fileUri = new Uri(indexPath).AbsoluteUri;
            string browserExe = FindChromiumHost();

            if (!string.IsNullOrEmpty(browserExe))
            {
                string userDataDir = Path.Combine(baseDir, "userdata");
                string prefFile = Path.Combine(userDataDir, "Default", "Preferences");
                bool isFirstLaunch = !File.Exists(prefFile);

                string windowArgs = "";
                if (isFirstLaunch)
                {
                    var area = Screen.PrimaryScreen.WorkingArea;
                    int targetW = Math.Min(1520, Math.Max(960, area.Width - 60));
                    int targetH = Math.Min(900, Math.Max(640, area.Height - 60));
                    int posX = area.Left + Math.Max(0, (area.Width - targetW) / 2);
                    int posY = area.Top + Math.Max(0, (area.Height - targetH) / 2);
                    windowArgs = string.Format(" --window-size={0},{1} --window-position={2},{3}", targetW, targetH, posX, posY);
                }

                string args = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --no-first-run --no-default-browser-check --disable-sync --disable-background-networking --disable-features=Translate,msEdgeSidebarV2,msHubApps{2}",
                    fileUri,
                    userDataDir.TrimEnd('\\'),
                    windowArgs
                );

                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = browserExe,
                    Arguments = args,
                    WorkingDirectory = baseDir,
                    UseShellExecute = false
                };
                Process.Start(psi);
                return;
            }

            // 兜底：若极简系统卸载了 Edge 和 Chrome，直接调用系统默认 HTML 打开方式（依然 100% 离线可用）
            Process.Start(new ProcessStartInfo
            {
                FileName = indexPath,
                UseShellExecute = true
            });
        }

        private static string FindChromiumHost()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\Edge\Application\msedge.exe"),
                GetAppPathFromRegistry("msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe"),
                GetAppPathFromRegistry("chrome.exe")
            };

            foreach (string path in candidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    return path;
                }
            }
            return null;
        }

        private static string GetAppPathFromRegistry(string exeName)
        {
            try
            {
                using (RegistryKey key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exeName))
                {
                    if (key != null)
                    {
                        object val = key.GetValue("");
                        if (val != null) return val.ToString();
                    }
                }
            }
            catch
            {
            }
            return null;
        }
    }
}
