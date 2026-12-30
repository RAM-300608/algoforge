"""Clicks through the running app. Start the backend and frontend first (see README)."""
import os, time
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv("BASE_URL", "http://localhost:5173")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    crashes = []
    page.on("pageerror", lambda e: crashes.append(str(e)) if str(e) != "Event" else None)  # "Event": editor CDN blocked
    go = lambda path: page.goto(BASE + path, wait_until="domcontentloaded")
    button = lambda name: page.get_by_role("button", name=name, exact=True)
    see = lambda words: expect(page.get_by_text(words).first).to_be_visible()

    go("/visualizer"); button("Next").click(); see("Step 1 of")
    go("/structures"); page.get_by_label("Structure", exact=True).select_option("Stack")
    page.get_by_label("Value", exact=True).fill("7"); button("Push").click(); see("Added 7.")
    button("Pop").click(); see("Removed 7.")
    go("/hash"); page.get_by_label("Key", exact=True).fill("10"); button("Insert").click(); see("10 mod 7 = 3.")
    go("/playground"); button("Run").click(); see("Comparisons:")
    go("/graphs?mode=Kruskal"); button("Next step").click(); see("Chosen edges")
    go("/techniques?t=lcs"); button("Finish").click(); see("match")
    go("/visualizer?view=trees"); button("Next").click(); see("Visited: 20")
    go("/visualizer?view=graphs"); button("Play").click(); see("Visited: A, B")
    go("/practice"); page.get_by_label("Level").select_option("Hard"); see("2 of 10 problems")
    go("/quiz"); button("Start quiz").click(); button("Finish quiz").click(); see("You got 0 of")

    email = f"e2e{int(time.time())}@example.com"
    go("/account"); button("I’m new here").click()
    page.get_by_label("Name", exact=True).fill("Test"); page.get_by_label("Email", exact=True).fill(email)
    page.get_by_label("Password (8 or more characters)").fill("a-long-password")
    button("Create account").click(); see("Saved history")
    go("/visualizer"); button("Play").click(); page.wait_for_timeout(1000)
    go("/account"); see("Watched bubble sort")
    go("/lab"); button("Measure in Python").click()
    expect(page.get_by_text("Your saved runs")).to_be_visible(timeout=60000)
    button("View").click()
    go("/account"); see("Saved history")
    button("Log out").click(); see("I’m new here")

    assert not crashes, crashes
    browser.close()
print("All browser tests passed")
