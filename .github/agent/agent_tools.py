#!/usr/bin/env python3
"""Runner helpers for the agent workflows. Installed in each repo at .github/agent/agent_tools.py and
always executed from the default-branch copy, never from the PR branch. Stdlib + PyYAML only."""

import argparse
import fnmatch
import json
import re
import subprocess
import sys

SECRET_PATTERNS = {
    "aws-access-key": r"AKIA[0-9A-Z]{16}",
    "github-token": r"gh[pousr]_[A-Za-z0-9]{36,}",
    "anthropic-key": r"sk-ant-[A-Za-z0-9_\-]{20,}",
    "slack-token": r"xox[baprs]-[A-Za-z0-9-]{10,}",
    "private-key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "generic-secret": r"(?i)(api[_-]?key|secret|token|passwd|password)\s*[:=]\s*['\"][^'\"\s]{12,}['\"]",
}
SEVERITIES = ("blocker", "major", "minor", "nit")
MARKER = "<!-- agent-report {} -->"


def secret_scan(diff: str) -> list[str]:
    """Names of patterns found on added lines, as 'file: pattern'. Never returns the matched text."""
    hits, current = [], "?"
    for line in diff.splitlines():
        if line.startswith("+++ "):
            current = line[4:].removeprefix("b/")
        elif line.startswith("+") and not line.startswith("+++"):
            for name, pat in SECRET_PATTERNS.items():
                if re.search(pat, line):
                    hits.append(f"{current}: {name}")
    return sorted(set(hits))


def protected_hits(paths: list[str], protected: list[str]) -> list[str]:
    out = []
    for p in paths:
        for pat in protected:
            base = p.rsplit("/", 1)[-1]
            if (pat.endswith("/") and p.startswith(pat)) or fnmatch.fnmatch(p, pat) or fnmatch.fnmatch(base, pat):
                out.append(p)
                break
    return out


def parse_findings(data: dict) -> tuple[list[dict], dict]:
    """review.json: {"findings": [{"severity", "path", "line", "body"}]}. Unknown severities become 'major'
    (fail safe: never silently downgrade)."""
    findings = []
    for f in data.get("findings", []):
        sev = f.get("severity") if f.get("severity") in SEVERITIES else "major"
        findings.append({**f, "severity": sev})
    counts = {s: sum(1 for f in findings if f["severity"] == s) for s in SEVERITIES}
    return findings, counts


def report_comment(run_ref: str, nonce: str, **data) -> str:
    return MARKER.format(json.dumps({"run": int(run_ref), "nonce": nonce, **data}))


def find_cost(obj) -> float:
    """Looks for the Claude run's total cost anywhere in its execution output."""
    if isinstance(obj, dict):
        for k in ("total_cost_usd", "cost_usd"):
            if isinstance(obj.get(k), int | float):
                return float(obj[k])
        return max((find_cost(v) for v in obj.values()), default=0.0)
    if isinstance(obj, list):
        return max((find_cost(v) for v in obj), default=0.0)
    return 0.0


def pr_body(task: dict, checks: dict, models: dict, flagged: list[str]) -> str:
    lines = [
        f"## Task #{task['task_id']}",
        task["description"],
        "",
        "## Acceptance criteria",
        task.get("acceptance_criteria") or "_none given_",
        "",
        "## Checks",
    ]
    for name, result in checks.items():
        lines.append(f"- {name}: {result}")
    lines += ["", "## Models", *(f"- {role}: {m}" for role, m in models.items())]
    if flagged:
        lines += ["", "## Protected paths changed (review closely)", *(f"- `{p}`" for p in flagged)]
    lines += ["", "_Opened by the Task-to-PR platform. A human decides whether to merge._"]
    return "\n".join(lines)


# Connectors the platform knows how to wire (MCP servers). Policy picks names from this list; a name
# not listed here is ignored, so settings can never inject an arbitrary server or command.
CONNECTORS = {
    "context7": {"type": "http", "url": "https://mcp.context7.com/mcp"},  # current library docs
    # Code knowledge graph (callers, dependencies, impact). Off until an admin adds it to mcp_servers.
    # Pinned, never @latest. Its npm license is PolyForm Noncommercial: confirm use is allowed and
    # review this version before enabling it on a repo.
    "gitnexus": {"type": "stdio", "command": "npx", "args": ["-y", "gitnexus@1.6.7", "mcp"]},
}


def mcp_config(names: list[str]) -> tuple[dict, list[str]]:
    """(.mcp.json content, tool allow entries) for the requested connector names."""
    chosen = [n for n in dict.fromkeys(names) if n in CONNECTORS]
    return {"mcpServers": {n: CONNECTORS[n] for n in chosen}}, [f"mcp__{n}" for n in chosen]


# Skill routing: the task text picks which skills the agent must read first. Deterministic keyword
# match (no model call), most specific type first. Core skills always apply.
CORE_SKILLS = ["ground-the-task", "small-focused-diffs", "verify-before-done", "write-the-pr-summary"]
TASK_TYPES = [
    # (type, keywords, skills in the order they should be used)
    ("testing", r"\b(tests?|testing|unit test|e2e|end-to-end|coverage|flaky|spec)\b",
     ["understand-the-codebase", "testing-unit", "testing-api", "testing-e2e",
      "testing-coverage-gaps", "testing-fix-flaky"]),
    ("bugfix", r"\b(bug|fix|broken|crash|error|fails?|failing|wrong|regression|not working)\b",
     ["debug-systematically", "test-first-bugfix", "write-good-tests"]),
    ("refactor", r"\b(refactor|restructure|clean ?up|rename|simplify|reorgani[sz]e)\b",
     ["understand-the-codebase", "refactor-safely", "write-good-tests"]),
    ("dependency", r"\b(upgrade|update (the )?(package|dependenc)|dependenc|bump|version of)\b",
     ["dependency-upgrade"]),
    ("performance", r"\b(slow|speed|performance|optimi[sz]e|faster|latency|lazy)\b",
     ["understand-the-codebase", "performance-check", "write-good-tests"]),
    ("database_api", r"\b(database|schema|migration|endpoint|api|model|table|column)\b",
     ["understand-the-codebase", "database-and-api-changes", "testing-api", "secure-by-default"]),
    ("ui", r"\b(ui|screen|page|component|button|form|layout|style|css|design|board|modal)\b",
     ["understand-the-codebase", "ui-changes", "accessibility-check", "testing-unit"]),
]
FEATURE_SKILLS = ["understand-the-codebase", "write-good-tests", "secure-by-default"]


def route_skills(description: str, role: str = "author") -> dict:
    """Which skills this task needs, in order. Reviewer and fixer have their own fixed skills."""
    if role == "reviewer":
        return {"type": "review", "skills": ["review-with-evidence"]}
    if role == "fixer":
        return {"type": "fix", "skills": ["fix-findings-only", "verify-before-done"]}
    text = description.lower()
    kinds = [(k, sk) for k, rx, sk in TASK_TYPES if re.search(rx, text)]
    primary = kinds[0][0] if kinds else "feature"
    picked = list(CORE_SKILLS)
    for _, sk in kinds[:2] or [("feature", FEATURE_SKILLS)]:  # at most two types, no skill sprawl
        picked += sk
    return {"type": primary, "skills": list(dict.fromkeys(picked))}


def _run(*cmd: str, check=True) -> str:
    return subprocess.run(cmd, capture_output=True, text=True, check=check).stdout


def _cli() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("manifest")
    m.add_argument("claude_md")
    s = sub.add_parser("scan")
    s.add_argument("base")
    pr = sub.add_parser("protected")
    pr.add_argument("base")
    pr.add_argument("manifest_json")
    c = sub.add_parser("cost")
    c.add_argument("execution_file")
    b = sub.add_parser("body")
    b.add_argument("--task", required=True)
    b.add_argument("--checks", required=True)
    b.add_argument("--models", required=True)
    b.add_argument("--flagged", default="[]")
    r = sub.add_parser("report")
    r.add_argument("--run", required=True)
    r.add_argument("--nonce", required=True)
    r.add_argument("--json", default="{}")
    sk = sub.add_parser("skills")
    sk.add_argument("--task", required=True)
    sk.add_argument("--role", default="author")
    mc = sub.add_parser("mcp")
    mc.add_argument("--names", default="[]", help="JSON list of connector names")
    f = sub.add_parser("findings")
    f.add_argument("review_json")
    a = ap.parse_args()

    if a.cmd == "manifest":
        import yaml  # noqa: PLC0415

        text = open(a.claude_md).read()
        mt = re.match(r"\A---\s*\n(.*?)\n---", text, re.S)
        print(json.dumps(yaml.safe_load(mt.group(1)) if mt else {}))
    elif a.cmd == "scan":
        hits = secret_scan(_run("git", "diff", "--no-color", f"{a.base}...HEAD"))
        print("\n".join(hits))
        return 1 if hits else 0
    elif a.cmd == "protected":
        paths = _run("git", "diff", "--name-only", f"{a.base}...HEAD").split()
        protected = json.load(open(a.manifest_json)).get("protected_paths", [])
        print(json.dumps(protected_hits(paths, protected)))
    elif a.cmd == "cost":
        try:
            print(find_cost(json.load(open(a.execution_file))))
        except (OSError, ValueError):
            print(0.0)
    elif a.cmd == "body":
        print(pr_body(json.loads(a.task), json.loads(a.checks), json.loads(a.models), json.loads(a.flagged)))
    elif a.cmd == "report":
        print(report_comment(a.run, a.nonce, **json.loads(a.json)))
    elif a.cmd == "skills":
        r = route_skills(json.loads(a.task).get("description", ""), a.role)
        print(f"{r['type']}: " + ", ".join(r["skills"]))
    elif a.cmd == "mcp":
        cfg, allow = mcp_config(json.loads(a.names))
        json.dump(cfg, open("mcp.json", "w"))
        print(",".join(allow))
    elif a.cmd == "findings":
        findings, counts = parse_findings(json.load(open(a.review_json)))
        print(json.dumps({"findings": findings, "counts": counts}))
    return 0


if __name__ == "__main__":
    sys.exit(_cli())
