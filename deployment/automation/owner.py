"""Owner-operated Google Apps Script HEAD updater. Python 3.10+ stdlib only."""
import argparse
import base64
import hashlib
import http.server
import json
import os
from pathlib import Path
import re
import secrets
import stat
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser

REPO = "Hemualla/daily-job-radar"
BRANCH = "development/phase-3c1-resume-intelligence"
FILES = {"multi": "deployment/multi/Code.gs", "pilot": "deployment/pilot/Code.gs", "full": "Code.gs"}
HOME = Path.home()/".daily-job-radar"
SCOPE = "https://www.googleapis.com/auth/script.projects"
API = "https://script.googleapis.com/v1/projects/"
AUTH = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN = "https://oauth2.googleapis.com/token"
LIMIT = 20_000_000


class Stop(Exception):
    """Only locally composed, non-sensitive error messages."""


def require(ok, message):
    if not ok:
        raise Stop(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def validate_sha(sha):
    require(isinstance(sha, str) and re.fullmatch("[0-9a-f]{40}", sha), "Use a full commit SHA.")


def validate_artifact(data, kind):
    require(kind in FILES and 10000 < len(data) < 4_000_000, "Invalid artifact size or selection.")
    source = data.decode("utf-8")
    require(source.startswith("/** @OnlyCurrentDoc */") and "\0" not in source
            and "function runOnboardingPilot()" in source
            and "function radarDialogSource_()" in source
            and "/*BUNDLE*/" not in source, "Incomplete installation artifact.")
    require(("function openLibrary()" in source) == (kind == "multi"), "Wrong pilot generation.")
    if kind in ("pilot", "multi"):
        require("function checkOnboardingPilot()" in source and
                not re.search(r"\b(UrlFetchApp|ScriptApp|DriveApp|GmailApp|MailApp|startRadar|setupRadar)\b", source),
                "Unexpected pilot capabilities.")
    else:
        require("function setupRadar()" in source and "function refreshRadar()" in source,
                "Missing application entry points.")
    return source


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise Stop("Unexpected HTTP redirect. Stopped.")


def request(url, method="GET", data=None, token=None, raw=False):
    headers = {"User-Agent": "DailyJobRadar-Owner/1"}
    if token:
        require(url.startswith(API), "Unexpected OAuth destination.")
        headers["Authorization"] = "Bearer "+token
    if data is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded" if url == TOKEN else "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=45) as response:
            body = response.read(LIMIT+1)
    except urllib.error.HTTPError as exc:
        raise Stop(f"HTTP {exc.code} during {method}. Check access and quotas.") from None
    except (OSError, urllib.error.URLError):
        raise Stop("Network failure. Check connectivity before retrying.") from None
    require(len(body) <= LIMIT, "Response too large.")
    return body if raw else json.loads(body)


def approved_source(kind, sha, expected):
    validate_sha(sha)
    require(kind in FILES and re.fullmatch("[0-9a-f]{64}", expected), "Missing release digest.")
    ref = request(f"https://api.github.com/repos/{REPO}/git/ref/heads/{BRANCH}")
    require(ref.get("ref") == "refs/heads/"+BRANCH and ref["object"].get("type") == "commit"
            and ref["object"]["sha"] == sha, "Not the current approved GitHub branch tip.")
    data = request(f"https://raw.githubusercontent.com/{REPO}/{sha}/{FILES[kind]}", raw=True)
    require(digest(data) == expected, "Build digest mismatch. No Google request made.")
    return validate_artifact(data, kind)


def private_read(path):
    mode = path.lstat().st_mode
    require(stat.S_ISREG(mode) and not mode & 0o077, "Expected an owner-only regular file (chmod 600).")
    return json.loads(path.read_bytes())


def authorize(client):
    """Desktop OAuth with PKCE, exact state and short-lived loopback listener."""
    client_id = client["client_id"]
    require(client_id.endswith(".apps.googleusercontent.com"), "Invalid Google desktop client.")
    state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    result = {}

    class Callback(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            url = urllib.parse.urlsplit(self.path)
            q = urllib.parse.parse_qs(url.query)
            if (self.headers.get("Host") != host or url.path != "/" or
                    len(q.get("state", [])) != 1 or
                    not secrets.compare_digest(q["state"][0].encode(), state.encode())):
                self.send_error(400)
                return
            result["code"] = q["code"][0] if len(q.get("code", [])) == 1 and "error" not in q else ""
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            self.wfile.write(b"Return to the deployment utility. You can close this tab.")

    with http.server.HTTPServer(("127.0.0.1", 0), Callback) as server:
        host = "127.0.0.1:"+str(server.server_port)
        redirect = "http://"+host+"/"
        params = {"client_id": client_id, "redirect_uri": redirect, "response_type": "code",
                  "scope": SCOPE, "access_type": "online", "state": state, "prompt": "select_account",
                  "code_challenge": challenge, "code_challenge_method": "S256"}
        require(webbrowser.open(AUTH+"?"+urllib.parse.urlencode(params)), "Open a graphical desktop browser.")
        server.timeout = 1
        deadline = time.monotonic()+180
        while not result and time.monotonic() < deadline:
            server.handle_request()
    require(result.get("code"), "Authorization denied or timed out.")
    fields = {"code": result["code"], "redirect_uri": redirect, "client_id": client_id,
              "client_secret": client["client_secret"], "grant_type": "authorization_code",
              "code_verifier": verifier}
    response = request(TOKEN, "POST", urllib.parse.urlencode(fields).encode())
    require(response.get("scope", "").split() == [SCOPE] and response.get("access_token"),
            "Expected only the Apps Script projects permission.")
    return response["access_token"]


def validate_target(target, kind):
    for key in ("scriptId", "parentId"):
        require(isinstance(target.get(key), str) and re.fullmatch(r"[A-Za-z0-9_-]{20,200}", target[key]),
                "Expected raw script and spreadsheet IDs in the private target file.")
    require(target["scriptId"] != target["parentId"] and target.get("kind") == kind and kind in FILES
            and isinstance(target.get("title"), str) and target["title"].strip(),
            "Invalid target. Check project title, IDs and package type.")


def files_of(items):
    """Drop output-only metadata, retain every uploadable file and its original source."""
    files = {}
    for item in items:
        name, kind, source = item["name"], item["type"], item["source"]
        require(isinstance(name, str) and name and name.casefold() not in files and
                isinstance(source, str) and kind in ("SERVER_JS", "JSON", "HTML"),
                "Unsupported or duplicate file. No safe replacement available.")
        files[name.casefold()] = dict(name=name, type=kind, source=source)
    manifest = files.get("appsscript", {})
    require(manifest.get("name") == "appsscript" and manifest.get("type") == "JSON",
            "Missing Apps Script manifest.")
    try:
        config = json.loads(manifest["source"])
    except ValueError:
        raise Stop("Malformed manifest.") from None
    require(isinstance(config, dict), "Malformed manifest.")
    return [files[k] for k in sorted(files)]


def fingerprint(files):
    return digest(encode(files_of(files)))


def replacement(files, source, kind):
    items = files_of(files)
    manifest = json.loads(next(f["source"] for f in items if f["name"] == "appsscript"))
    require(manifest.get("runtimeVersion") == "V8", "Enable the V8 runtime before deploying.")
    current = next((f for f in items if f["name"].casefold() == "code"), None)
    if kind == "multi":
        require(all(f["name"] in ("appsscript", "Code") for f in items), "Use a dedicated blank project.")
        scopes = {"https://www.googleapis.com/auth/"+s for s in ("spreadsheets.currentonly", "script.container.ui")}
        services = manifest.get("dependencies", {}).get("enabledAdvancedServices", [])
        if services:
            require(services == [{"userSymbol": "Drive", "serviceId": "drive", "version": "v3"}],
                    "Only optional Drive v3 is supported.")
            scopes.add("https://www.googleapis.com/auth/drive.file")
        require(set(manifest.get("oauthScopes", [])) == scopes and not manifest.get("dependencies", {}).get("libraries"),
                "Review the multi pilot manifest and exact scopes first.")
    if current:
        require(current["name"] == "Code" and current["type"] == "SERVER_JS",
                "Expected a server file named Code.")
        old = current["source"]
        if kind == "multi":
            require(digest(old.encode()) in (digest(source.encode()),
                    "949d89d3ddf86eac189d6d6778e2aeb08108d752df9d1c7c01950a071a73ded6") or
                    re.fullmatch(r"\s*(?:function\s+myFunction\s*\(\s*\)\s*\{\s*\})?\s*", old),
                    "Expected the exact Phase 3C release, this release, or a fresh multi project. Check for edits.")
        else:
            require("function openLibrary()" not in old, "Do not replace the multi pilot.")
        require(not ("function checkOnboardingPilot()" in old and kind == "full" or
                     "function setupRadar()" in old and kind == "pilot"),
                "Pilot and full projects must stay separate.")
        current["source"] = source
    else:
        items.append({"name": "Code", "type": "SERVER_JS", "source": source})
    return files_of(items)


class Google:
    def __init__(self, target, token):
        self.target, self.token = target, token
        self.base = API+target["scriptId"]

    def read(self, version=None):
        meta = request(self.base, token=self.token)
        require(all(meta.get(k) == self.target[k] for k in ("scriptId", "parentId", "title")),
                "Script, bound spreadsheet or project title mismatch.")
        suffix = "" if version is None else "?versionNumber="+str(version)
        response = request(self.base+"/content"+suffix, token=self.token)
        require(response["scriptId"] == self.target["scriptId"], "Unexpected source project.")
        return files_of(response["files"])

    def write(self, files):
        request(self.base+"/content", "PUT", encode({"files": files}), self.token)

    def version(self, description):
        result = request(self.base+"/versions", "POST", encode({"description": description}), self.token)
        number = result.get("versionNumber")
        require(type(number) is int and number > 0, "No version number returned.")
        return number


def save_new(path, doc):
    data = encode(doc)
    with path.open("xb") as handle:
        os.fchmod(handle.fileno(), 0o600)
        handle.write(data)
        handle.flush()
        os.fsync(handle.fileno())
    require(encode(private_read(path)) == data, "Private backup failed readback.")


def snapshot(directory, target, before, after, action, sha):
    key = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())+"-"+secrets.token_hex(5)
    folder = directory/key
    folder.mkdir(mode=0o700)
    before_hash = fingerprint(before)
    prior_commit = None
    for record in sorted(directory.glob("*/verified.json"), reverse=True):
        if record.parent.is_symlink():
            continue
        prior = private_read(record)
        if prior.get("projectHash") == before_hash and prior.get("commit") and prior.get("kind") == target["kind"]:
            prior_commit = prior["commit"]
            break
    doc = dict(target=target, before=before, beforeHash=before_hash, priorCommit=prior_commit,
               afterHash=fingerprint(after), action=action, sha=sha)
    save_new(folder/"backup.json", doc)
    return folder


def recover(directory, target, key, current):
    require(re.fullmatch(r"\d{8}T\d{6}Z-[0-9a-f]{10}", key), "Invalid backup handle.")
    folder = directory/key
    require(not folder.is_symlink(), "Unexpected backup link.")
    doc = private_read(folder/"backup.json")
    require(doc["target"] == target and fingerprint(doc["before"]) == doc["beforeHash"],
            "Backup target or source fingerprint mismatch.")
    require(fingerprint(current) == doc["afterHash"],
            "Current source differs from this release. Do not overwrite newer edits. See rollback guide.")
    return files_of(doc["before"]), doc.get("priorCommit")


def transaction(api, directory, target, *, source=None, sha=None, rollback=None, prompt=input):
    kind = target["kind"]
    validate_target(target, kind)
    before = api.read()
    if rollback:
        action = "ROLLBACK"
        after, sha = recover(directory, target, rollback, before)
    else:
        action = "DEPLOY"
        validate_sha(sha)
        validate_artifact(source.encode(), kind)
        after = replacement(before, source, kind)
    if after == before:
        print("Already matches. No update or new version.")
        return
    folder = snapshot(directory, target, before, after, action, sha or rollback)
    print("Backup verified:", folder.name)
    print(action, kind, sha or rollback, "project", ascii(target["title"]),
          "script suffix", target["scriptId"][-6:], "sheet suffix", target["parentId"][-6:])
    old = {f["name"]: f for f in before}
    new = {f["name"]: f for f in after}
    for name in sorted(set(old)|set(new)):
        a, b = old.get(name), new.get(name)
        status = "unchanged" if a == b else "create" if not a else "remove" if not b else "replace"
        print(status, ascii(name), len((a or {}).get("source", "").encode()), "->",
              len((b or {}).get("source", "").encode()), "bytes")
    expected = fingerprint(after)
    print("Proposed project SHA-256:", expected)
    print("Pause existing triggers and close other editors. This changes HEAD immediately.")
    challenge = action+" "+target["scriptId"][-6:]+" "+expected[:12]
    require(prompt("Type "+challenge+" to approve: ") == challenge, "Cancelled. No update sent.")
    receipt = dict(action=action, kind=kind, commit=sha, restoredBackup=rollback,
                   projectHash=expected, version=None, backup=folder.name)
    # An interrupted request may have succeeded. Never replay a write blindly.
    save_new(folder/"pending.json", receipt)
    require(api.read() == before, "Project changed since preview. No update sent.")
    stage = "upload"
    try:
        api.write(after)
        stage = "source readback"
        require(api.read() == after, "Source readback mismatch.")
        stage = "version creation"
        number = api.version("Daily Job Radar "+kind+" "+action+" "+(sha or rollback))
        receipt["version"] = number
        stage = "version verification"
        require(api.read(number) == after and api.read() == after, "Version mismatch or concurrent edit.")
        stage = "receipt"
        save_new(folder/"verified.json", receipt)
    except Exception:
        try:
            actual = api.read()
            state = "proposed" if actual == after else "previous" if actual == before else "different"
        except Exception:
            state = "unknown"
        save_new(folder/"failed.json", dict(receipt, stage=stage, observed=state))
        raise Stop(f"Failed during {stage}. HEAD is {state}. Backup {folder.name}. See rollback guide.") from None
    print("Verified HEAD and Google version", number, "receipt", folder.name)
    return receipt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    jobs = parser.add_subparsers(dest="action", required=True)
    for name in ["deploy", "rollback", "check"]:
        command = jobs.add_parser(name)
        command.add_argument("kind", choices=FILES)
        if name == "deploy":
            command.add_argument("sha")
            command.add_argument("digest")
        elif name == "rollback":
            command.add_argument("backup")
    args = parser.parse_args()
    require(sys.stdin.isatty() and sys.stdout.isatty() and not os.environ.get("CI"),
            "Run from an interactive owner desktop, outside CI.")
    os.umask(0o077)
    require(HOME.is_dir() and not HOME.is_symlink() and not HOME.stat().st_mode & 0o077
            and HOME.stat().st_uid == os.getuid(), "Create the private owner directory with mode 700.")
    require(not any((d/".git").is_file() or (d/".git/HEAD").exists() for d in [HOME, *HOME.parents]),
            "Keep the owner directory outside all Git repositories.")
    target = private_read(HOME/(args.kind+".json"))
    validate_target(target, args.kind)
    client = private_read(HOME/"desktop.json")["installed"]
    if args.action == "deploy":
        source = approved_source(args.kind, args.sha, args.digest)
    api = Google(target, authorize(client))
    if args.action == "check":
        files = api.read()
        print("Verified target", ascii(target["title"]), len(files), "files. HEAD SHA-256:", fingerprint(files))
    elif args.action == "deploy":
        transaction(api, HOME, target, source=source, sha=args.sha)
    else:
        transaction(api, HOME, target, rollback=args.backup)


if __name__ == "__main__":
    try:
        main()
    except Stop as exc:
        sys.exit(str(exc))
    except (EOFError, KeyboardInterrupt):
        sys.exit("Interrupted. If approval was entered, check HEAD and the private backup before retrying.")
    except Exception:
        sys.exit("Stopped. Check private files, permissions, Google configuration and any pending receipt.")
