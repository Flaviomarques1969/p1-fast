import json, subprocess, sys, glob, os
# Uso: python3 testar-trava.py <arquivo-de-casos.json> [hook]
# casos: [{"nome":..., "cwd":..., "cmd":...}]
casos = json.load(open(sys.argv[1]))
hook = sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser("~/.claude/hooks/carimbo-ambiente.py")
t = sorted(glob.glob(os.path.expanduser("~/.claude/projects/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/*.jsonl")), key=os.path.getmtime)[-1]
for c in casos:
    p = {"hook_event_name": "PreToolUse", "tool_name": "Bash", "cwd": c["cwd"], "transcript_path": t,
         "tool_input": {"command": c["cmd"]}}
    r = subprocess.run([sys.executable, hook], input=json.dumps(p), capture_output=True, text=True)
    d = json.loads(r.stdout) if r.stdout.strip() else {}
    h = d.get("hookSpecificOutput", {})
    dec = h.get("permissionDecision", "passa")
    txt = (h.get("permissionDecisionReason") or h.get("additionalContext") or "").replace("\n", " ")[:120]
    print("%-28s %-6s %s" % (c["nome"], dec, txt))
