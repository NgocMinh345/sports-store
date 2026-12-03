"""Playwright test: login gate for add-to-cart + checkout (VELOCITY shop).
Run: ~/workspace/tools/playwright-venv/bin/python test-login-gate.py
Dev server must be up at http://127.0.0.1:3100 (npm run dev).
Chromium on this VM has no network, so Unsplash images won't load - not a failure.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3100"
EMAIL = "test-gate@example.com"
NAME = "Người Test"
PW = "matkhau123"

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"[{'PASS' if ok else 'FAIL'}] {name} {detail}")


def cart_count(page):
    label = page.get_by_label("Giỏ hàng").first.get_attribute("aria-label") or ""
    # aria-label: "Giỏ hàng, N sản phẩm"
    try:
        return int(label.split(",")[1].strip().split(" ")[0])
    except Exception:
        return -1


def register_and_login_in_modal(page):
    """In the open AuthModal: register, then login with the new account."""
    page.get_by_role("button", name="Đăng ký", exact=True).last.click()
    page.locator("#auth-name").fill(NAME)
    page.locator("#auth-email").fill(EMAIL)
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng ký", exact=True).last.click()
    page.get_by_text("Đăng ký thành công!").wait_for(timeout=5000)
    # modal switched back to login tab; email kept, password cleared
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng nhập", exact=True).last.click()
    page.get_by_role("dialog", name="Đăng nhập để tiếp tục").wait_for(state="detached", timeout=8000)


def pick_size_color(page):
    page.get_by_role("button", name="Đỏ", exact=True).first.click()
    page.get_by_role("button", name="41", exact=True).first.click()


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context()
    page = ctx.new_page()
    page.on("pageerror", lambda e: print("PAGEERROR:", e))

    # ---- a. Chưa đăng nhập: thêm giỏ bị chặn bằng modal, giỏ vẫn 0 ----
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).wait_for(timeout=15000)
    pick_size_color(page)
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).click()
    dlg = page.get_by_role("dialog", name="Đăng nhập để tiếp tục")
    dlg.wait_for(timeout=5000)
    check("a1 modal hiện khi thêm giỏ chưa đăng nhập",
          dlg.get_by_text("Đăng nhập để thêm vào giỏ hàng").is_visible())
    check("a2 giỏ vẫn 0 món", cart_count(page) == 0, f"count={cart_count(page)}")

    # ---- b. Đăng nhập trong modal -> tự thêm món vừa bấm, giỏ tăng ----
    register_and_login_in_modal(page)
    page.wait_for_timeout(800)
    check("b1 giỏ tăng lên 1 sau khi đăng nhập",
          cart_count(page) == 1, f"count={cart_count(page)}")
    check("b2 navbar hiện tên người dùng",
          page.get_by_text(f"Xin chào, {NAME}").is_visible())
    # close the cart drawer if it opened
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)

    # ---- e. Refresh vẫn còn đăng nhập ----
    page.reload()
    page.get_by_text(f"Xin chào, {NAME}").wait_for(timeout=10000)
    check("e refresh vẫn đăng nhập", True)
    check("e2 giỏ vẫn 1 sau refresh", cart_count(page) == 1,
          f"count={cart_count(page)}")

    # ---- c. Đăng xuất, giỏ còn đồ -> thanh toán bị chặn bằng modal ----
    page.get_by_role("button", name="Đăng xuất", exact=True).first.click()
    page.wait_for_timeout(500)
    check("c0 đăng xuất xong navbar hết tên",
          not page.get_by_text(f"Xin chào, {NAME}").is_visible())
    page.goto(f"{BASE}/cart")
    page.get_by_role("button", name="Đặt hàng", exact=True).wait_for(timeout=10000)
    check("c1 giỏ vẫn còn đồ sau đăng xuất", cart_count(page) == 1,
          f"count={cart_count(page)}")
    page.get_by_role("button", name="Đặt hàng", exact=True).click()
    dlg = page.get_by_role("dialog", name="Đăng nhập để tiếp tục")
    dlg.wait_for(timeout=5000)
    check("c2 modal hiện khi thanh toán COD chưa đăng nhập",
          dlg.get_by_text("Đăng nhập để thanh toán").is_visible())
    check("c3 không thấy bước QR khi chưa đăng nhập",
          not page.get_by_text("Quét mã để thanh toán").is_visible())

    # ---- c4. Đăng nhập trong modal -> COD chạy tiếp tới màn thành công ----
    page.locator("#auth-email").fill(EMAIL)
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng nhập", exact=True).last.click()
    page.get_by_text("Đặt hàng thành công!").wait_for(timeout=10000)
    check("c4 COD đi hết flow sau khi đăng nhập", True)
    check("c5 giỏ về 0 sau đặt hàng COD", cart_count(page) == 0,
          f"count={cart_count(page)}")

    # ---- d. MoMo: đăng nhập rồi thanh toán -> tới bước QR demo ----
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).wait_for(timeout=15000)
    pick_size_color(page)
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).click()
    page.wait_for_timeout(800)
    check("d1 thêm giỏ khi đã đăng nhập không mở modal",
          page.get_by_role("dialog", name="Đăng nhập để tiếp tục").count() == 0)
    page.goto(f"{BASE}/cart")
    page.get_by_role("button", name="Đặt hàng", exact=True).wait_for(timeout=10000)
    page.get_by_label("MoMo").click()
    page.get_by_role("button", name="Thanh toán bằng QR", exact=True).wait_for(timeout=10000)
    page.get_by_role("button", name="Thanh toán bằng QR", exact=True).click()
    page.get_by_text("Quét mã để thanh toán").wait_for(timeout=10000)
    check("d2 MoMo tới bước QR demo khi đã đăng nhập", True)
    page.get_by_role("button", name="Quay lại đổi phương thức").click()
    page.wait_for_timeout(500)

    # ---- f. Đăng xuất -> thêm giỏ / thanh toán lại bị chặn ----
    page.get_by_role("button", name="Đăng xuất", exact=True).first.click()
    page.wait_for_timeout(500)
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).wait_for(timeout=15000)
    pick_size_color(page)
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).click()
    dlg = page.get_by_role("dialog", name="Đăng nhập để tiếp tục")
    dlg.wait_for(timeout=5000)
    check("f1 sau đăng xuất, thêm giỏ lại bị chặn",
          dlg.get_by_text("Đăng nhập để thêm vào giỏ hàng").is_visible())
    page.get_by_role("button", name="Đóng").click()
    page.goto(f"{BASE}/cart")
    page.get_by_role("button", name="Đặt hàng", exact=True).wait_for(timeout=10000)
    page.get_by_role("button", name="Đặt hàng", exact=True).click()
    dlg = page.get_by_role("dialog", name="Đăng nhập để tiếp tục")
    dlg.wait_for(timeout=5000)
    check("f2 sau đăng xuất, thanh toán lại bị chặn",
          dlg.get_by_text("Đăng nhập để thanh toán").is_visible())

    browser.close()

print()
fails = [r for r in results if not r[1]]
print(f"TOTAL: {len(results) - len(fails)}/{len(results)} pass")
sys.exit(1 if fails else 0)
