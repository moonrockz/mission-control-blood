"""Exercise the real Blood UI and replay commands from its clipboard in Chrome."""

import json
import shlex
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

CLI = sys.argv[1] if len(sys.argv) > 1 else "./mission_control"


@contextmanager
def session(browser, *roots):
    server = subprocess.Popen([CLI, "ui", *roots], stderr=subprocess.PIPE, text=True)
    context = browser.new_context(
        viewport={"width": 1360, "height": 900},
        permissions=["clipboard-read", "clipboard-write"],
    )
    errors = []
    try:
        line = server.stderr.readline()
        assert line.startswith("Open http://127.0.0.1:"), line
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(line.split()[1])
        expect(page.locator("#actions button")).to_have_count(2)
        yield page
        assert not errors, errors
    finally:
        context.close()
        server.terminate()
        server.wait(timeout=5)


def replay(page):
    page.locator("#json").click()
    command = page.locator("dialog pre").first.inner_text()
    shown = json.loads(page.locator("dialog pre").last.inner_text())
    page.locator("#close").click()
    page.locator("#copy").click()
    page.wait_for_function("async cmd => await navigator.clipboard.readText() === cmd", arg=command)
    args = shlex.split(page.evaluate("navigator.clipboard.readText()"))
    assert args[0] == "./mission_control"
    # Never execute clipboard text through a shell.
    output = subprocess.check_output([CLI, *args[1:]], timeout=10)
    assert shown == json.loads(output)
    return shown


def examples(page):
    expect(page.locator("#details h3")).to_have_text("Review the bot pilot")
    page.locator("#tools").click()
    for tool in json.loads(subprocess.check_output([CLI, "tool", "list", "--json"])):
        if not tool.get("ui_action"):
            continue
        expect(page.locator("#actions")).to_contain_text(tool["ui_action"])
        expect(page.locator("dialog")).to_contain_text(tool["id"])
    page.locator("#close").click()
    # One root is a dependent of the other. The graph must still lay out all terms.
    page.locator("#right").fill("First reply report")
    page.locator("#run").click()
    expect(page.locator(".node")).to_have_count(3)
    expect(page.locator(".wires")).to_be_visible()
    expect(page.locator(".node").last).to_be_in_viewport()
    report = page.locator(".node").filter(has_text="First reply report")
    row = page.locator("#rows button").filter(has_text="First reply report")
    for term, origin in [("Term B", "A"), ("Term A", "B")]:
        if term == "Term A":
            page.locator("#swap").click()
        expect(report.locator("small")).to_have_text(term)
        report.click()
        expect(page.locator("#details .badge")).to_have_text(term)
        expect(page.locator("#details .path b")).to_have_text(origin)
        expect(page.locator("#details")).to_contain_text("live-chat.ttl:9")
        page.locator("#list").click()
        expect(row.locator("span")).to_have_text(term)
        page.locator("#graph").click()
    # Two spellings of one IRI really do identify both starting terms.
    page.locator("#right").fill("https://moonrockz.github.io/examples/harbor-desk#waitReport")
    page.locator("#run").click()
    expect(report.locator("small")).to_have_text("Both terms")
    page.locator("#left").fill("Bot")
    page.locator("#right").fill("Human agent")
    page.locator("#run").click()
    page.get_by_role("button", name="B only A person replies").click()
    expect(page.locator("#details")).to_contain_text("live-chat.ttl:11")
    reports = replay(page)
    assert [r["root"]["label"] for r in reports] == ["Bot", "Human agent"]
    assert [any(e["path"][-1]["subject"]["iri"].endswith("#premiumPromise")
                for e in r["effects"]) for r in reports] == [False, True]
    page.locator("#details .jump").click()
    expect(page.locator("#details")).to_contain_text("First human reply time")
    assert replay(page)[0]["term"]["iri"].endswith("#premiumPromise")
    page.locator("#start").fill("Unknown")
    page.locator("#run").click()
    expect(page.locator("#message")).to_contain_text("UnknownTerm")
    expect(page.locator("#result")).to_be_hidden()
    page.locator("#workspace").select_option(label="Moonrockz")
    expect(page.locator("#details h3")).to_have_text("Review the host upgrade")
    page.locator("#list").click()
    page.locator("#rows button").filter(has_text="Successful completion").click()
    expect(page.locator("#details")).to_contain_text("terms.ttl:8")
    assert replay(page)[0]["term"]["label"] == "Review the host upgrade"
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#workspace").select_option(label="Morphir")
    page.locator("#actions button").first.click()
    expect(page.locator("#rows")).to_be_visible()
    expect(page.locator("#details h3")).to_have_text("Read a versioned V4 file in MoonBit")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def custom(browser):
    with tempfile.TemporaryDirectory(prefix="Jo's example ") as root:
        folder = Path(root) / ".mission-control/dictionary"
        folder.mkdir(parents=True)
        file = folder / "terms.ttl"
        data = b"""<urn:item> <http://www.w3.org/2000/01/rdf-schema#label> "Jo's <b>item</b>" ."""
        file.write_bytes(data)
        with session(browser, root) as page:
            expect(page.locator("#result")).to_be_hidden()
            page.locator("#actions button").last.click()
            page.locator("#start").fill("Jo's <b>item</b>")
            page.locator("#run").click()
            expect(page.locator("#details h3")).to_have_text("Jo's <b>item</b>")
            assert replay(page)[0]["term"]["iri"] == "urn:item"
        assert file.read_bytes() == data


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        with session(browser) as page:
            examples(page)
        custom(browser)
        browser.close()
    print("Impact explorer passed in Chrome")
