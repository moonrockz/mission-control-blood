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
    result = subprocess.run([CLI, *args[1:]], capture_output=True, timeout=10)
    expected = 0
    if isinstance(shown, dict) and "findings" in shown:
        assert args[1:3] == ["policy", "check"] and args[-2:] == [shown["policy"], "--json"]
        expected = int(any(f["severity"] == "Error" for f in shown["findings"]))
    elif isinstance(shown, dict) and "report" in shown:
        assert args[1:3] == ["policy", "assess"] and args[-2:] == [shown["policy"], "--json"]
        expected = int(shown["report"]["exit_code"])
    assert result.returncode == expected and not result.stderr, result
    assert shown == json.loads(result.stdout)
    return shown


def navigation(page):
    expect(page.locator("#knowledge")).to_have_attribute("aria-current", "page")
    expect(page.locator("#projectName")).to_have_text("Harbor Desk")
    page.locator("#swap").click()
    page.locator("#projects").get_by_text("Moonrockz").click()
    expect(page.locator("#details h3")).to_have_text("Review the host upgrade")
    page.locator("#back").click()
    expect(page.locator("#left")).to_have_value("First human reply time")
    page.locator("#forward").click()
    expect(page.locator("#workspace")).to_have_value("Moonrockz")
    page.locator("#collapse").click()
    expect(page.locator(".sidebar")).to_be_hidden()
    page.locator("#expand").click()
    page.locator("#inspector").click()
    expect(page.locator("#details")).to_be_hidden()
    page.locator("#inspector").click()
    page.locator("#zen").click()
    expect(page.locator(".strip")).to_be_hidden()
    page.keyboard.press("Escape")
    expect(page.locator("#details")).to_be_visible()
    page.keyboard.press("Control+k")
    page.locator("dialog input").fill("policy.check")
    page.keyboard.press("Enter")
    expect(page.locator("#projectName")).to_have_text("Decisions")
    page.locator("#problems").click()
    expect(page.locator("#drawerContent")).to_contain_text("decision-needs-owner")
    page.locator("#impact").click()
    expect(page.locator("#drawerContent")).to_contain_text("No problems")
    page.locator("#closeDrawer").click()
    page.keyboard.press("1")
    expect(page.locator("#startPage")).to_be_visible()
    page.locator("#homeProjects").get_by_text("Morphir").click()
    expect(page.locator("#details h3")).to_have_text("Read a versioned V4 file in MoonBit")
    page.locator("#home").click()
    page.keyboard.press("5")
    expect(page.locator("#workspace")).to_have_value("Morphir")
    assert page.evaluate("!JSON.stringify(localStorage).includes('Morphir')")


def command_palette(page):
    dialog = page.get_by_role("dialog", name="Command palette")
    field = dialog.get_by_role("combobox")
    selected = dialog.get_by_role("option", selected=True)

    def execute(query):
        page.keyboard.press("Control+k")
        field.fill(query)
        expect(selected).to_have_count(1)
        field.press("Enter")
        expect(dialog).to_be_hidden()

    expect(page.locator("#details h3")).to_have_text("Review the bot pilot")
    page.locator("#left").focus()
    page.keyboard.press("Control+Shift+p")
    expect(field).to_be_focused()
    expect(selected).to_contain_text("Harbor Desk")
    field.press("ArrowUp")
    expect(selected).to_be_in_viewport()
    assert selected.get_attribute("id") == field.get_attribute("aria-activedescendant")
    assert selected.get_attribute("id") == dialog.get_by_role("option").last.get_attribute("id")
    field.press("ArrowDown")
    expect(selected).to_contain_text("Harbor Desk")
    field.press("ArrowDown")
    expect(selected).to_contain_text("Moonrockz")
    expect(field).to_be_focused()
    field.fill("nothing-matches-this")
    field.press("Enter")
    expect(dialog.get_by_role("status")).to_have_text("No command found.")
    assert field.get_attribute("aria-activedescendant") is None
    field.press("Escape")
    expect(page.locator("#left")).to_be_focused()

    page.locator("#find").click()
    dialog.get_by_role("button", name="Commands", exact=False).click()
    expect(dialog.get_by_role("group", name="Projects", exact=True)).to_have_count(0)
    expect(field).to_be_focused()
    field.fill("> View: toggle inspector")
    field.press("Enter")
    expect(page.locator("#details")).to_be_hidden()
    execute("@first reply report")
    expect(page.locator("#details h3")).to_have_text("First reply report")
    execute("pref: contrast high")
    expect(page.locator("html")).to_have_attribute("data-contrast", "high")
    execute("view: show list")
    expect(page.locator("#rows")).to_be_visible()
    execute("workspace: view json")
    expect(page.locator("#modal")).to_be_visible()
    page.locator("#close").click()
    execute("> policy.check")
    expect(page.locator("#findings article")).to_be_visible()
    execute("#missing-owner")
    expect(page.locator("#findings article")).to_be_focused()

    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#quickFind").click()
    field.fill("@first reply report")
    expect(dialog.get_by_role("option")).to_have_count(0)
    dialog.get_by_role("button", name="View:").click()
    expect(selected).to_contain_text("Impact")
    assert dialog.evaluate("d => d.scrollWidth <= d.clientWidth")
    selected.click()
    expect(page.locator("#result")).to_be_visible()
    page.keyboard.press("Meta+Shift+p")
    expect(field).to_be_focused()
    field.fill("> nav:")
    field.press("ArrowDown")
    field.press("Enter")
    expect(page.locator("#knowledge")).to_have_attribute("aria-current", "page")


def appearance(page):
    root = page.locator("html")
    expect(root).to_have_attribute("data-scheme", "moonrockz")
    page.emulate_media(color_scheme="dark", contrast="more")
    expect(root).to_have_attribute("data-dark", "true")
    expect(root).to_have_attribute("data-high", "true")
    page.locator("#appearance").click()
    expect(root).to_have_attribute("data-appearance", "light")
    page.locator("#settings").click()
    expect(page.locator("#schemes button")).to_have_text([
        "Moonrockz", "Minimal", "Halloween", "Cobalt", "Emerald",
        "Monokai", "GitHub", "VS Code", "Claude Code",
    ])
    for mode in ["light", "dark"]:
        page.locator(f"#modes [value='{mode}']").click()
        for contrast in ["standard", "high"]:
            page.locator(f"#contrast [value='{contrast}']").click()
            for scheme in page.locator("#schemes button").all():
                scheme.click()
                expect(root).to_have_attribute("data-scheme", scheme.get_attribute("value"))
                assert scheme.evaluate("""tile => {
                  const vars = getComputedStyle(document.documentElement)
                  return ['--fg','--bg','--card','--primary','--on-primary'].every(key =>
                    /^#[0-9a-f]{6}$/.test(vars.getPropertyValue(key)) &&
                    vars.getPropertyValue(key) === getComputedStyle(tile).getPropertyValue(key))
                }""")
    page.locator("#schemes [value='github']").click()
    page.locator("#presentation [value='icons-only']").click()
    page.locator("#wrap [value='on']").click()
    page.locator("#return").click()
    expect(page.locator("#knowledge span")).to_be_hidden()
    page.reload()
    expect(page.locator("#details h3")).to_have_text("Review the bot pilot")
    expect(root).to_have_attribute("data-scheme", "github")
    expect(root).to_have_attribute("data-appearance", "dark")
    expect(root).to_have_attribute("data-contrast", "high")
    expect(root).to_have_attribute("data-word-wrap", "on")
    expect(root).to_have_attribute("data-sidebar-presentation", "icons-only")
    assert root.evaluate("e => getComputedStyle(e).getPropertyValue('--card')") == "#0e1218"
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#settings").click()
    expect(page.locator("#preferences")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#mobileReturn").click()
    page.locator("#quickFind").click()
    page.locator("dialog input").fill("decisions")
    page.keyboard.press("Enter")
    expect(page.locator("#findings article")).to_be_visible()
    assert replay(page)["documents_checked"] == 2


def examples(page):
    expect(page.locator("#details h3")).to_have_text("Review the bot pilot")
    page.locator("#tools").click()
    for tool in json.loads(subprocess.check_output([CLI, "tool", "list", "--json"])):
        if not tool.get("ui_action"):
            continue
        if tool["namespace"] == "impact":
            expect(page.locator("#actions")).to_contain_text(tool["ui_action"])
        expect(page.locator("#modal")).to_contain_text(tool["ui_action"])
        expect(page.locator("#modal")).to_contain_text(tool["id"])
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
            page.locator("#policies").click()
            expect(page.locator("#noPolicy")).to_contain_text("--policy")
            expect(page.locator("#run")).to_be_hidden()
            expect(page.locator("#json")).to_be_hidden()
            page.locator("#impact").click()
            expect(page.locator("#details h3")).to_have_text("Jo's <b>item</b>")
        assert file.read_bytes() == data


def decisions(page):
    page.locator("#tools").click()
    page.get_by_role("button", name="Open Check policy").click()
    expect(page.locator("#workbench h1")).to_have_text("Policy explorer")
    expect(page.locator("#run")).to_have_text("Check policy")
    expect(page.locator("#package")).to_have_text("okf.decisions")
    expect(page.locator("#rules")).to_have_text("decision-needs-owner")
    expect(page.locator("#report")).to_contain_text("2 documents checked")
    finding = page.locator("#findings article")
    expect(finding).to_have_count(1)
    expect(finding.locator(".badge")).to_have_text("Error")
    expect(finding).to_contain_text("accepted decision has no owner")
    expect(finding).to_contain_text("Add `owner` to frontmatter.")
    finding.get_by_title("Copy location").click()
    page.wait_for_function(
        "async () => await navigator.clipboard.readText() === 'examples/decisions/kb:/0001-missing-owner.md'"
    )
    page.locator("#severity .Warning").click()
    expect(page.locator("#findings")).to_contain_text("No findings at this severity")
    # Filtering does not change the underlying report or the copied CLI.
    assert replay(page)["findings"][0]["severity"] == "Error"
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#severity .Error").click()
    expect(finding).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#impact").click()
    expect(page.locator("#workspace")).to_have_value("Harbor Desk")
    expect(page.locator("#details h3")).to_have_text("Review the bot pilot")


def custom_policies(browser):
    with tempfile.TemporaryDirectory(prefix="Jo's policies ") as root:
        first = Path(root) / "first"
        second = Path(root) / "second"
        first.mkdir()
        second.mkdir()
        (first / "note.md").write_text("# Note")
        decision = second / "decision.md"
        decision.write_text("---\ntype: Decision\nstatus: accepted\n---\n# New")
        owners = Path(root) / "owners.rego"
        owners.write_bytes(Path("examples/decisions/decisions.rego").read_bytes())
        audit = Path(root) / "audit.rego"
        audit.write_text("""package audit
# METADATA
# custom:
#   okf:
#     rule: check-note
#     severity: warn
notes contains finding if {
    some doc in input.documents
    doc.path == "/note.md"
    print("checked", doc.path)
    finding := {"bundle": doc.bundle, "path": doc.path, "line": 1, "message": "<b>check note</b>"}
}

# METADATA
# description: Review all decisions
# custom:
#   okf:
#     rule: review
#     severity: info
review if { true }
""")
        with session(browser, first, "--with", second, "--policy", owners, "--policy", audit) as page:
            expect(page.locator("#rootCount")).to_have_text("2 folders")
            page.locator("#roots").click()
            expect(page.locator("dialog pre")).to_have_text([
                str(first), str(second), str(owners), str(audit),
                "./mission_control ui ROOT [--with ROOT]… [--policy FILE]…",
            ])
            page.locator("#close").click()
            assert replay(page)["findings"][0]["bundle"] == str(second)
            decision.write_text("---\ntype: Decision\nstatus: accepted\nowner: Core\n---\n# New")
            page.locator("#run").click()
            expect(page.locator("#findings")).to_have_text("No findings.")
            assert replay(page)["findings"] == []
            page.locator("#policy").select_option(str(audit))
            expect(page.locator("#diagnostics")).to_have_text("checked /note.md")
            page.locator("#logs").click()
            expect(page.locator("#drawerContent")).to_have_text("checked /note.md")
            page.locator("#closeDrawer").click()
            expect(page.locator("#findings article")).to_have_count(2)
            page.locator("#severity .Warning").click()
            expect(page.locator("#findings h3")).to_have_text("<b>check note</b>")
            expect(page.locator("#findings")).to_contain_text(str(first) + ":/note.md:1")
            page.locator("#severity .Info").click()
            expect(page.locator("#findings h3")).to_have_text("Review all decisions")
            assert replay(page)["rules_checked"] == ["check-note", "review"]
            audit.write_text("package broken\nwhat if {")
            page.locator("#run").click()
            expect(page.locator("#message")).to_contain_text("InvalidPolicy")
            expect(page.locator("#report")).to_be_hidden()
            expect(page.locator("#json")).to_be_hidden()
            audit.unlink()
            page.locator("#run").click()
            expect(page.locator("#message")).to_contain_text("Cannot inspect")
            page.locator("#policy").select_option(str(owners))
            expect(page.locator("#findings")).to_have_text("No findings.")
            for index in range(10):
                (second / f"missing-{index}.md").write_text("---\ntype: Decision\nstatus: accepted\n---\n")
            page.locator("#run").click()
            expect(page.locator("#findings article")).to_have_count(10)
            expect(page.locator("#json")).to_be_in_viewport()
            page.locator("#findings article").last.scroll_into_view_if_needed()
            expect(page.locator("#severity")).to_be_in_viewport()
            assert len(replay(page)["findings"]) == 10


def assessments(page):
    page.locator("#tools").click()
    page.get_by_role("button", name="Open Assess & score").click()
    expect(page.locator("#workbench h1")).to_have_text("Assessment explorer")
    expect(page.locator("#projectName")).to_have_text("OpenSpec Change")
    expect(page.locator("#run")).to_have_text("Assess & score")
    expect(page.locator("#package")).to_contain_text("fnv1a64:")
    expect(page.locator("#scorecards")).to_be_visible()
    expect(page.locator("#scorecards")).to_contain_text("95.54 · A")
    expect(page.locator("#scorecards")).to_contain_text("97.17 · A")
    expect(page.locator("#scorecards")).to_contain_text("never grants human approval")
    expect(page.locator("#findings article")).to_have_count(3)
    replayed = replay(page)
    assert replayed["report"]["container_scorecards"][0]["outcome"]["Scored"]["score"] == "95.54"
    assert replayed["report"]["approval_granted"] is False
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        with session(browser) as page:
            examples(page)
        with session(browser) as page:
            decisions(page)
        with session(browser) as page:
            assessments(page)
        with session(browser) as page:
            navigation(page)
        with session(browser) as page:
            command_palette(page)
        with session(browser) as page:
            appearance(page)
        custom(browser)
        custom_policies(browser)
        browser.close()
    print("Shell, command palette, themes, impact, policy and assessment explorers passed in Chrome")
