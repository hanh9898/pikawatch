#!/usr/bin/env python3
"""Machine gate for this documentation repository (ADR-44).

Checks:
- relative links and anchors in Markdown files resolve;
- Markdown tables have the same number of columns on every row;
- ADRs numbered 42 or later carry a Rollback label (ADR-42);
with --base and --head, also:
- CHANGELOG.md changes when documentation changes;
- every commit carries a human Signed-off-by or agent provenance trailers;
with the PR_BODY environment variable set, also:
- the pull request description names the codes it serves (a "Serves:" line).

Standard library only. Exit code 1 when any check fails.
"""
import argparse
import os
import re
import subprocess
import sys


def slug(heading):
    heading = heading.strip().lower()
    heading = re.sub(r"[^\w\- ]", "", heading, flags=re.UNICODE)
    return heading.replace(" ", "-")


def markdown_files(root):
    found = []
    for directory, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules")]
        for name in files:
            if name.endswith(".md"):
                found.append(os.path.join(directory, name))
    return sorted(found)


def strip_code(text):
    return re.sub(r"```.*?```", "", text, flags=re.S)


def collect_anchors(files):
    anchors = {}
    for path in files:
        names = set()
        in_code = False
        with open(path, encoding="utf-8") as handle:
            for line in handle:
                if line.startswith("```"):
                    in_code = not in_code
                if not in_code and line.startswith("#"):
                    names.add(slug(line.lstrip("#")))
        anchors[os.path.abspath(path)] = names
    return anchors


def table_columns(row):
    row = re.sub(r"`[^`]*`", "", row)
    return row.strip().strip("|").count("|") + 1


def check_files(root):
    problems = []
    files = markdown_files(root)
    anchors = collect_anchors(files)
    for path in files:
        with open(path, encoding="utf-8") as handle:
            text = strip_code(handle.read())
        for match in re.finditer(r"\]\(([^)\s]+)\)", text):
            link = match.group(1)
            if re.match(r"^[a-z]+:", link):
                continue
            target_path, _, fragment = link.partition("#")
            if target_path:
                target = os.path.abspath(os.path.join(os.path.dirname(path), target_path))
            else:
                target = os.path.abspath(path)
            if not os.path.exists(target):
                problems.append(f"broken link in {path}: {link}")
                continue
            if fragment and target.endswith(".md") and fragment not in anchors.get(target, set()):
                problems.append(f"missing anchor in {path}: {link}")
        rows = []
        for line in text.splitlines() + [""]:
            if line.strip().startswith("|"):
                rows.append(line)
                continue
            if rows and len({table_columns(r) for r in rows}) > 1:
                problems.append(f"uneven table in {path}: {rows[0][:60]}")
            rows = []
    adr_dir = os.path.join(root, "docs", "adr")
    if os.path.isdir(adr_dir):
        for name in sorted(os.listdir(adr_dir)):
            number = re.match(r"^(\d{4})-.*\.md$", name)
            if number and int(number.group(1)) >= 42:
                with open(os.path.join(adr_dir, name), encoding="utf-8") as handle:
                    if "*Rollback*" not in handle.read():
                        problems.append(f"ADR without a Rollback label: docs/adr/{name}")
    return problems


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout


def check_range(base, head):
    problems = []
    changed = [f for f in git("diff", "--name-only", f"{base}...{head}").splitlines() if f]
    docs_changed = [f for f in changed if f.endswith(".md") and f != "CHANGELOG.md"]
    if docs_changed and "CHANGELOG.md" not in changed:
        problems.append("documentation changed but CHANGELOG.md did not")
    shas = git("rev-list", "--no-merges", f"{base}..{head}").split()
    for sha in shas:
        message = git("log", "-1", "--format=%B", sha)
        human = re.search(r"^Signed-off-by: .+", message, re.M)
        agent = re.search(r"^Co-Authored-By: .+", message, re.M) and re.search(
            r"^[A-Za-z]+-Session: .+", message, re.M
        )
        if not human and not agent:
            problems.append(
                f"commit {sha[:12]} has neither Signed-off-by nor agent trailers "
                "(Co-Authored-By and a *-Session trailer)"
            )
    return problems


def check_body(body):
    if re.search(r"^[\s>*_-]*Serves[*_]*\s*:[*_]*\s*\S", body, re.M | re.I):
        return []
    return ["pull request description has no 'Serves:' line naming macro codes"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=".")
    parser.add_argument("--base")
    parser.add_argument("--head")
    args = parser.parse_args()
    problems = check_files(args.root)
    if args.base and args.head:
        problems += check_range(args.base, args.head)
    body = os.environ.get("PR_BODY")
    if body is not None:
        problems += check_body(body)
    for problem in problems:
        print(problem)
    print(f"problems: {len(problems)}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
