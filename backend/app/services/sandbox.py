"""Sends code to a Judge0 server. User code never runs inside this application."""
import base64, json, logging, os
import httpx
from fastapi import HTTPException

LANGUAGES = {"python": 71, "javascript": 63, "c": 50}  # Judge0 CE language ids
# The harness sends only the arguments to the sandbox. Expected answers stay here.
HARNESS = {
    "python": "\nimport json as _j, sys as _s\nprint('\\n@@' + _j.dumps(solve(*_j.loads(_s.stdin.read()))))\n",
    "javascript": "\nconsole.log('\\n@@' + JSON.stringify(solve(...JSON.parse(require('fs').readFileSync(0, 'utf8')))))\n",
}
b64 = lambda s: base64.b64encode(s.encode()).decode()
text = lambda s: base64.b64decode(s).decode(errors="replace")[:5000] if s else ""

def execute(language: str, code: str, stdin: str = "") -> dict:
    url = os.getenv("JUDGE0_URL")
    if not url:
        raise HTTPException(503, "The code sandbox is not set up.")
    try:
        response = httpx.post(f"{url.rstrip('/')}/submissions?base64_encoded=true&wait=true", timeout=30,
            headers={"X-Auth-Token": os.getenv("JUDGE0_TOKEN", "")},
            json={"language_id": LANGUAGES[language], "source_code": b64(code), "stdin": b64(stdin),
                  "cpu_time_limit": 3, "memory_limit": 128000, "enable_network": False})
        response.raise_for_status()
        r = response.json()
        status = r["status"]["id"]
    except (httpx.HTTPError, KeyError, ValueError):
        logging.exception("Sandbox request failed")
        raise HTTPException(502, "The code sandbox did not answer. Try again shortly.")
    if status >= 13 or status < 3:
        raise HTTPException(502, "The code sandbox could not run that.")
    verdict = {3: "Finished", 4: "Wrong answer", 5: "Time limit exceeded", 6: "Compilation error"}.get(status, "Runtime error")
    return {"verdict": verdict, "output": text(r.get("stdout")), "error": text(r.get("compile_output")) or text(r.get("stderr"))}

def judge(language: str, code: str, tests: list[dict]) -> dict:
    total, passed = len(tests), 0
    for test in tests:
        result = execute(language, code + HARNESS[language], json.dumps(test["args"]))
        verdict, detail = result["verdict"], result["error"]
        if verdict == "Finished":
            lines = [line[2:] for line in result["output"].splitlines() if line.startswith("@@")]
            try:
                got = json.loads(lines[-1])
                correct = got == test["expected"] and isinstance(got, bool) == isinstance(test["expected"], bool)
            except (IndexError, ValueError):
                correct = False
            if correct:
                passed += 1
                continue
            verdict, detail = "Wrong answer", f"Input {json.dumps(test['args'])} should give {json.dumps(test['expected'])}."
        if test.get("hidden"):
            detail = "A hidden test did not pass."  # never leak hidden input, output or errors
        return {"verdict": verdict, "passed": passed, "total": total, "output": detail}
    return {"verdict": "Accepted", "passed": passed, "total": total, "output": ""}
