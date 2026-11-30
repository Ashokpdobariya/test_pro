Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
d = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = d
py = "python"
If fso.FileExists(d & "\runtime\python\python.exe") Then py = """" & d & "\runtime\python\python.exe"""
sh.Run py & " app.py", 0, False
