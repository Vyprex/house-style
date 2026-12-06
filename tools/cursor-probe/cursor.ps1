# The Windows cursor as drawn, read about every millisecond (GetCursorInfo), and the real mouse
# moved and pressed (SendInput), on commands read one a line from stdin:
#   move X Y   (physical pixels)   down   up   mark WORDS   dump   quit
# Every change of the cursor's handle or showing flag is kept with the time (ms, one clock with
# the marks); dump prints them since the last dump, one a line: "t<TAB>what", then "end".
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Threading;
public static class Cur {
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int x, y; }
    [StructLayout(LayoutKind.Sequential)] public struct CURSORINFO { public int cbSize, flags; public IntPtr hCursor; public POINT pt; }
    [StructLayout(LayoutKind.Sequential)] struct MOUSEINPUT { public int dx, dy, mouseData, dwFlags, time; public IntPtr extra; }
    [StructLayout(LayoutKind.Sequential)] struct INPUT { public int type; public MOUSEINPUT mi; }
    [DllImport("user32.dll")] static extern bool GetCursorInfo(ref CURSORINFO ci);
    [DllImport("user32.dll")] static extern IntPtr LoadCursor(IntPtr inst, int id);
    [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] static extern uint SendInput(uint n, INPUT[] inputs, int size);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
    [DllImport("winmm.dll")] static extern uint timeBeginPeriod(uint ms);
    static readonly Stopwatch clock = Stopwatch.StartNew();
    static readonly List<string> log = new List<string>();
    static readonly Dictionary<IntPtr, string> names = new Dictionary<IntPtr, string>();
    static int customs = 0;
    static volatile bool running = true;
    public static double Now() { return clock.Elapsed.TotalMilliseconds; }
    static string Name(IntPtr h) {
        string n;
        if (h == IntPtr.Zero) return "none";
        if (!names.TryGetValue(h, out n)) { n = "custom" + (++customs) + "@" + h.ToString("x"); names[h] = n; }
        return n;
    }
    public static void Start() {
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture;
        Thread.CurrentThread.CurrentCulture = CultureInfo.InvariantCulture;
        SetProcessDpiAwarenessContext(new IntPtr(-4));
        timeBeginPeriod(1);
        var known = new Dictionary<string, int> { {"arrow",32512},{"ibeam",32513},{"wait",32514},{"cross",32515},{"hand",32649},{"appstarting",32650},{"no",32648},{"sizeall",32646},{"sizens",32645} };
        foreach (var k in known) names[LoadCursor(IntPtr.Zero, k.Value)] = k.Key;
        var t = new Thread(() => {
            IntPtr last = new IntPtr(-1); int lastFlags = -1; long polls = 0; double worst = 0, before = Now();
            while (running) {
                var ci = new CURSORINFO(); ci.cbSize = Marshal.SizeOf(typeof(CURSORINFO));
                GetCursorInfo(ref ci);
                double now = Now(); polls++;
                if (now - before > worst) worst = now - before;
                before = now;
                if (ci.hCursor != last || ci.flags != lastFlags) {
                    lock (log) log.Add(now.ToString("0.0") + "\t" + Name(ci.hCursor) + (ci.flags == 1 ? "" : " flags=" + ci.flags) + " at " + ci.pt.x + "," + ci.pt.y);
                    last = ci.hCursor; lastFlags = ci.flags;
                }
                if (polls % 2000 == 0) { lock (log) log.Add(now.ToString("0.0") + "\tpoll gap worst " + worst.ToString("0.0") + " ms"); worst = 0; }
                Thread.Sleep(1);
            }
        });
        t.IsBackground = true; t.Priority = ThreadPriority.Highest; t.Start();
    }
    public static void State() {
        var ci = new CURSORINFO(); ci.cbSize = Marshal.SizeOf(typeof(CURSORINFO));
        bool ok = GetCursorInfo(ref ci);
        Mark("state ok=" + ok + " err=" + Marshal.GetLastWin32Error() + " " + Name(ci.hCursor) + " flags=" + ci.flags + " at " + ci.pt.x + "," + ci.pt.y);
    }
    public static void Mark(string w) { lock (log) log.Add(Now().ToString("0.0") + "\t--- " + w); }
    public static string Dump() { lock (log) { var s = string.Join("\n", log); log.Clear(); return s; } }
    [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
    // Through the input stack as a mouse would: the window under it is told, as SetCursorPos does not.
    public static void Move(int x, int y) {
        int vx = GetSystemMetrics(76), vy = GetSystemMetrics(77), vw = GetSystemMetrics(78), vh = GetSystemMetrics(79);
        var i = new INPUT(); i.type = 0; i.mi.dwFlags = 0x0001 | 0x8000 | 0x4000;
        i.mi.dx = (int)Math.Round((x - vx) * 65535.0 / (vw - 1)); i.mi.dy = (int)Math.Round((y - vy) * 65535.0 / (vh - 1));
        if (SendInput(1, new INPUT[] { i }, Marshal.SizeOf(typeof(INPUT))) != 1) throw new Exception("SendInput move failed " + Marshal.GetLastWin32Error());
    }
    public static void Button(bool down) {
        var i = new INPUT(); i.type = 0; i.mi.dwFlags = down ? 0x0002 : 0x0004;
        if (SendInput(1, new INPUT[] { i }, Marshal.SizeOf(typeof(INPUT))) != 1) throw new Exception("SendInput button failed " + Marshal.GetLastWin32Error());
        Mark(down ? "down" : "up");
    }
    public static void Stop() { running = false; }
}
'@
[Cur]::Start()
[Console]::Out.WriteLine('ready')
while ($true) {
    $line = [Console]::In.ReadLine()
    if ($null -eq $line -or $line -eq 'quit') { break }
    $w = $line -split ' ', 2
    switch ($w[0]) {
        'move' { $xy = $w[1] -split ' '; [Cur]::Move([int]$xy[0], [int]$xy[1]); [Cur]::Mark("move $($w[1])") }
        'down' { [Cur]::Button($true) }
        'up' { [Cur]::Button($false) }
        'state' { [Cur]::State() }
        'mark' { [Cur]::Mark($w[1]) }
        'dump' { $d = [Cur]::Dump(); if ($d) { [Console]::Out.WriteLine($d) }; [Console]::Out.WriteLine('end') }
        default { throw "unknown command: $line" }
    }
    [Console]::Out.Flush()
}
[Cur]::Stop()
