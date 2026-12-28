"""Credential-free release builder. Run in a disposable Codex Cloud workspace."""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile

from owner import BRANCH, REPO, FILES, Stop, validate_artifact, validate_sha, digest


def prepare(sha, kind):
    validate_sha(sha)
    # Only a reviewed branch tip from the canonical repo may supply build scripts.
    if os.environ.get("GITHUB_EVENT_NAME", "workflow_dispatch") != "workflow_dispatch":
        raise ValueError("Automatic and pull-request builds cannot issue release instructions.")
    with tempfile.TemporaryDirectory(prefix="radar-build-") as temp:
        root = Path(temp)
        env = {k: os.environ[k] for k in ("PATH", "LANG", "LC_ALL") if k in os.environ}
        env.update(HOME=temp, GIT_TERMINAL_PROMPT="0", PYTHONDONTWRITEBYTECODE="1")

        def run(*args):
            subprocess.run(args, cwd=root, env=env, check=True)

        run("git", "init", "-q")
        network = {k: v for k, v in os.environ.items() if k.lower() in
                   ("https_proxy", "http_proxy", "all_proxy", "no_proxy", "ssl_cert_file", "git_ssl_cainfo")}
        subprocess.run(["git", "fetch", "-q", "--depth=1", "https://github.com/"+REPO+".git",
                        "refs/heads/"+BRANCH], cwd=root, env={**env, **network}, check=True)
        tip = subprocess.check_output(["git", "rev-parse", "FETCH_HEAD"], cwd=root,
                                      env=env, text=True).strip()
        if tip != sha:
            raise ValueError("SHA must equal the reviewed branch tip. No project code ran.")
        run("git", "checkout", "-q", "--detach", sha)
        for builder in ["build.cjs", "deployment/build.cjs", "multi/build.cjs"]:
            run("node", builder)
            run("node", builder, "--check")
        run("git", "diff", "--exit-code", "--quiet", "HEAD")
        tests = sorted(str(p.relative_to(root)) for p in (root/"tests").glob("*.test.cjs"))
        run("node", "--test", "test.cjs", *tests, "experiments/audit.cjs",
            "experiments/cloud_execution/test.cjs")
        run("python3", "-m", "unittest", "experiments.test_probes")
        run("python3", "deployment/automation/test_automation.py")
        run("python3", "tests/browser_library.py")
        for path in FILES.values():
            run("python3", "tests/browser_profile.py", path)
        run("git", "diff", "--exit-code", "--quiet", "HEAD")
        data = (root/FILES[kind]).read_bytes()
        validate_artifact(data, kind)
        print("Verified", kind, sha, len(data), "bytes")
        print("Owner command (after independent review):")
        print("python3 -I owner.py deploy", kind, sha, digest(data))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=FILES)
    parser.add_argument("sha", help="Reviewed 40-character GitHub commit")
    args = parser.parse_args()
    try:
        prepare(args.sha, args.kind)
    except (ValueError, Stop, subprocess.CalledProcessError) as exc:
        parser.exit(1, "No release approved: "+str(exc)+"\n")
