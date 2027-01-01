Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""d:\bappi\Project\Synvidra AI\backend\start_synvidra.ps1""", 0, False
