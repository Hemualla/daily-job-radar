"""No Google account, real OAuth secrets, private Sheet, or outbound traffic."""
import contextlib
import copy
import hashlib
import io
import json
import os
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch
import urllib.parse
import urllib.request

import owner as o
import prepare

ROOT = Path(__file__).resolve().parents[2]
SHA = "a"*40
TARGET = dict(scriptId="s"*30, parentId="p"*30, title="Fixture", kind="pilot")
ARTIFACT = (ROOT/o.FILES["pilot"]).read_text()
INITIAL = [
    dict(name="Code", type="SERVER_JS", source="function myFunction() {}"),
    dict(name="appsscript", type="JSON", source='{"runtimeVersion":"V8", "timeZone":"Asia/Kolkata"}'),
    dict(name="Custom", type="HTML", source="<b>keep</b>"),
]


class SimulatedGoogle:
    def __init__(self):
        self.head = o.files_of(INITIAL)
        self.versions = {}
        self.writes = 0
        self.fail = None

    def read(self, version=None):
        return copy.deepcopy(self.head if version is None else self.versions[version])

    def write(self, files):
        self.writes += 1
        if self.fail == "reject":
            raise OSError("private response suppressed")
        self.head = copy.deepcopy(files)
        if self.fail == "lost":
            raise TimeoutError()
        if self.fail == "corrupt":
            self.head[1]["source"] = "unexpected"

    def version(self, description):
        if self.fail == "quota":
            raise OSError()
        n = len(self.versions)+1
        self.versions[n] = self.read() if self.fail != "version mismatch" else INITIAL
        return n


def approve(message):
    return message.removeprefix("Type ").removesuffix(" to approve: ")


class Tests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.api = SimulatedGoogle()
        self.log = io.StringIO()
        output = contextlib.redirect_stdout(self.log)
        output.__enter__()
        self.addCleanup(output.__exit__, None, None, None)

    def deploy(self, prompt=approve):
        return o.transaction(self.api, self.root, TARGET, sha=SHA, source=ARTIFACT, prompt=prompt)

    def restore(self, key, prompt=approve):
        return o.transaction(self.api, self.root, TARGET, rollback=key, prompt=prompt)

    def test_artifacts_and_immutable_github_gate(self):
        for kind, path in o.FILES.items():
            data = (ROOT/path).read_bytes()
            ref = {"ref": "refs/heads/"+o.BRANCH, "object": {"type": "commit", "sha": SHA}}
            with patch.object(o, "request", side_effect=[ref, data]) as get:
                self.assertEqual(o.approved_source(kind, SHA, o.digest(data)), data.decode())
                self.assertIn("/"+SHA+"/", get.call_args.args[0])
            with patch.object(o, "request", side_effect=[ref, data]):
                self.assertRaises(o.Stop, o.approved_source, kind, SHA, "0"*64)
        self.assertRaises(o.Stop, o.validate_artifact, b"short", "full")
        self.assertRaises(o.Stop, o.validate_artifact, ARTIFACT.encode(), "full")
        self.assertRaises(o.Stop, o.validate_sha, "main")
        with patch.object(o, "request", return_value=ref):
            self.assertRaises(o.Stop, o.approved_source, "pilot", "b"*40, "a"*64)
        with patch.dict(os.environ, GITHUB_EVENT_NAME="pull_request"):
            self.assertRaises(ValueError, prepare.prepare, SHA, "pilot")

    def test_full_project_and_prior_commit_recovery(self):
        full = {**TARGET, "kind": "full"}
        source = (ROOT/o.FILES["full"]).read_text()
        o.transaction(self.api, self.root, full, sha=SHA, source=source, prompt=approve)
        second = o.transaction(self.api, self.root, full, sha="c"*40,
                               source=source+"\\n// Next release", prompt=approve)
        result = o.transaction(self.api, self.root, full, rollback=second["backup"], prompt=approve)
        self.assertEqual(result["commit"], SHA)
        self.assertIn(INITIAL[1], self.api.head)
        self.assertIn(INITIAL[2], self.api.head)

    def test_invalid_target_prevents_content_access(self):
        for field in ["parentId", "scriptId", "title"]:
            with patch.object(o, "request", return_value={**TARGET, field: "different"}) as get:
                self.assertRaises(o.Stop, o.Google(TARGET, "dummy").read)
                self.assertEqual(get.call_count, 1)
        self.assertRaises(o.Stop, o.validate_target, {**TARGET, "scriptId": "../bad"}, "pilot")
        self.assertRaises(o.Stop, o.validate_target, TARGET, "full")

    def test_manifest_and_unknown_files(self):
        self.assertRaises(o.Stop, o.files_of, INITIAL[:1])
        self.assertRaises(o.Stop, o.files_of, INITIAL+INITIAL)
        self.assertRaises(o.Stop, o.replacement, [INITIAL[0]], ARTIFACT, "pilot")
        for f in INITIAL[1:]:
            self.assertIn(f, o.replacement(INITIAL, ARTIFACT, "pilot"))
        self.assertRaises(o.Stop, o.replacement, o.replacement(INITIAL, ARTIFACT, "pilot"), "", "full")

    def test_multi_isolation_and_manifest(self):
        source = (ROOT/o.FILES["multi"]).read_text()
        config = dict(runtimeVersion="V8", oauthScopes=[
            "https://www.googleapis.com/auth/"+k for k in ("spreadsheets.currentonly", "script.container.ui")])
        def content(old="function myFunction() {}"):
            return [dict(name="appsscript", type="JSON", source=o.json.dumps(config)),
                    dict(name="Code", type="SERVER_JS", source=old)]
        self.assertRaises(o.Stop, o.replacement, content(ARTIFACT), source, "multi")
        self.assertRaises(o.Stop, o.replacement, content(source+"\n// user edit"), source, "multi")
        self.assertIn(content()[0], o.replacement(content(source), source, "multi"))
        self.assertRaises(o.Stop, o.replacement, content(source), ARTIFACT, "pilot")
        self.assertRaises(o.Stop, o.validate_artifact, ARTIFACT.encode(), "multi")
        self.assertIn(content()[0], o.replacement(content(), source, "multi"))
        config["dependencies"] = dict(enabledAdvancedServices=[
            dict(userSymbol="Drive", serviceId="drive", version="v3")])
        self.assertRaises(o.Stop, o.replacement, content(), source, "multi")
        config["oauthScopes"].append("https://www.googleapis.com/auth/drive.file")
        self.assertIn(content()[0], o.replacement(content(), source, "multi"))
        config["oauthScopes"].append("https://www.googleapis.com/auth/drive")
        self.assertRaises(o.Stop, o.replacement, content(), source, "multi")

    def test_backup_before_approval_and_cancel(self):
        def reject(_):
            file = next(self.root.glob("*/backup.json"))
            self.assertEqual(o.private_read(file)["before"], self.api.head)
            self.assertEqual(file.stat().st_mode & 0o777, 0o600)
            return ""
        self.assertRaises(o.Stop, self.deploy, reject)
        self.assertEqual(self.api.writes, 0)

    def test_backup_failure_blocks_upload(self):
        with patch.object(o, "save_new", side_effect=OSError()):
            self.assertRaises(OSError, self.deploy)
        self.assertEqual(self.api.writes, 0)

    def test_concurrent_edit_aborts(self):
        def edit(message):
            self.api.head[0]["source"] = "edited"
            return approve(message)
        self.assertRaises(o.Stop, self.deploy, edit)
        self.assertEqual(self.api.writes, 0)

    def test_deploy_receipt_noop_rollback(self):
        result = self.deploy()
        self.assertEqual(result["commit"], SHA)
        self.assertEqual(result["version"], 1)
        self.assertEqual(o.private_read(self.root/result["backup"]/"verified.json"), result)
        self.assertIsNone(self.deploy())
        self.assertEqual(self.api.writes, 1)
        self.assertRaises(o.Stop, self.restore, result["backup"], lambda _: "")
        receipt = self.restore(result["backup"])
        self.assertEqual(receipt["version"], 2)
        self.assertEqual(self.api.head, o.files_of(INITIAL))
        self.assertNotIn(TARGET["scriptId"], self.log.getvalue())
        self.assertNotIn("myFunction", self.log.getvalue())

    def test_rejection_is_not_success(self):
        self.api.fail = "reject"
        with self.assertRaisesRegex(o.Stop, "previous"):
            self.deploy()
        self.assertFalse(list(self.root.glob("*/verified.json")))
        self.assertEqual(self.api.writes, 1)
        self.assertEqual(self.api.head, o.files_of(INITIAL))

    def test_lost_response_quota_and_version_mismatch_can_rollback(self):
        for stage in ("lost", "quota", "version mismatch"):
            self.api.fail = stage
            with self.assertRaisesRegex(o.Stop, "proposed"):
                self.deploy()
            key = next(f.parent.name for f in self.root.glob("*/failed.json")
                       if not (f.parent/"tested").exists())
            (self.root/key/"tested").touch()
            self.api.fail = None
            self.restore(key)
            self.assertEqual(self.api.head, o.files_of(INITIAL))

    def test_drift_or_bad_backup_prevents_destructive_restore(self):
        self.api.fail = "corrupt"
        with self.assertRaisesRegex(o.Stop, "different"):
            self.deploy()
        key = next(self.root.iterdir()).name
        self.assertRaises(o.Stop, self.restore, key)
        self.assertRaises(o.Stop, self.restore, "../unsafe")
        path = self.root/key/"backup.json"
        doc = o.private_read(path)
        doc["before"][1]["source"] = "tampered"
        path.write_bytes(o.encode(doc))
        self.assertRaisesRegex(o.Stop, "fingerprint", self.restore, key)

    def test_project_endpoints_use_only_official_api(self):
        api = o.Google(TARGET, "dummy")
        with patch.object(o, "request", side_effect=[
                TARGET, {"scriptId": TARGET["scriptId"], "files": INITIAL}, {}, {"versionNumber": 2}]) as send:
            api.write(api.read(1))
            self.assertEqual(api.version("fixture"), 2)
            calls = send.call_args_list
            self.assertTrue(all(c.args[0].startswith(o.API) for c in calls))
            self.assertTrue(calls[1].args[0].endswith("?versionNumber=1"))
            self.assertEqual(calls[2].args[1], "PUT")
            self.assertEqual(json.loads(calls[2].args[2])["files"], o.files_of(INITIAL))
        self.assertRaises(o.Stop, o.request, "https://example.invalid/", token="dummy")

    def test_missing_credentials_no_network(self):
        with patch.object(o, "HOME", self.root), patch.object(o.sys, "argv", ["owner", "check", "pilot"]), \
             patch.object(o.sys.stdin, "isatty", return_value=True), patch.object(o.sys.stdout, "isatty", return_value=True), \
             patch.dict(os.environ, {}, clear=True), patch.object(o, "request") as network:
            o.save_new(self.root/"pilot.json", TARGET)
            mask = os.umask(0o077)
            try:
                self.assertRaises(FileNotFoundError, o.main)
            finally:
                os.umask(mask)
            network.assert_not_called()

    def test_local_pkce_callback_rejects_foreign_state(self):
        observed = {}
        def open_browser(url):
            query = urllib.parse.parse_qs(urllib.parse.urlsplit(url).query)
            self.assertTrue(url.startswith(o.AUTH+"?"))
            self.assertEqual(query["scope"], [o.SCOPE])
            self.assertEqual(query["access_type"], ["online"])
            def reply():
                agent = urllib.request.build_opener(urllib.request.ProxyHandler({}))
                base = query["redirect_uri"][0]
                try:
                    agent.open(base+"?state=wrong&code=fake", timeout=4)
                except urllib.error.HTTPError as exc:
                    observed["wrong"] = exc.code
                with agent.open(base+"?state="+query["state"][0]+"&code=demo", timeout=4) as response:
                    observed["right"] = response.status
            observed["thread"] = threading.Thread(target=reply)
            observed["thread"].start()
            observed["challenge"] = query["code_challenge"][0]
            return True
        def exchange(url, method, data):
            self.assertEqual((url, method), (o.TOKEN, "POST"))
            fields = urllib.parse.parse_qs(data.decode())
            verifier = fields["code_verifier"][0].encode()
            self.assertEqual(o.base64.urlsafe_b64encode(hashlib.sha256(verifier).digest()).rstrip(b"=").decode(),
                             observed["challenge"])
            return dict(scope=o.SCOPE, access_token="test-only")
        with patch.object(o.webbrowser, "open", open_browser), patch.object(o, "request", exchange):
            self.assertEqual(o.authorize(dict(client_id="fake.apps.googleusercontent.com",
                                              client_secret="dummy")), "test-only")
        observed["thread"].join()
        self.assertEqual((observed["wrong"], observed["right"]), (400, 200))
        self.assertNotIn("test-only", self.log.getvalue())


if __name__ == "__main__":
    unittest.main()
