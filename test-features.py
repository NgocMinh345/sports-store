"""Playwright test: order history, wishlist, reviews, price filter,
recently viewed (VELOCITY shop).
Run: ~/workspace/tools/playwright-venv/bin/python test-features.py
Dev server must be up at http://127.0.0.1:3100 (npm run dev).
Chromium on this VM has no network, so Unsplash images won't load - not a failure.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3100"
EMAIL_A = "test-feat-a@example.com"
EMAIL_B = "test-feat-b@example.com"
NAME_A = "Người A"
NAME_B = "Người B"
PW = "matkhau123"

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"[{'PASS' if ok else 'FAIL'}] {name} {detail}")


def cart_count(page):
    label = page.get_by_label("Giỏ hàng").first.get_attribute("aria-label") or ""
    try:
        return int(label.split(",")[1].strip().split(" ")[0])
    except Exception:
        return -1


def wishlist_count(page):
    label = page.get_by_label("Sản phẩm yêu thích").first.get_attribute("aria-label") or ""
    try:
        return int(label.split(",")[1].strip().split(" ")[0])
    except Exception:
        return -1


def modal(page):
    return page.get_by_role("dialog", name="Đăng nhập để tiếp tục")


def register_in_modal(page, name, email):
    modal(page).wait_for(timeout=5000)
    page.get_by_role("button", name="Đăng ký", exact=True).last.click()
    page.locator("#auth-name").fill(name)
    page.locator("#auth-email").fill(email)
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng ký", exact=True).last.click()
    page.get_by_text("Đăng ký thành công!").wait_for(timeout=5000)
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng nhập", exact=True).last.click()
    modal(page).wait_for(state="detached", timeout=8000)


def login_in_modal(page, email):
    modal(page).wait_for(timeout=5000)
    page.locator("#auth-email").fill(email)
    page.locator("#auth-password").fill(PW)
    page.get_by_role("button", name="Đăng nhập", exact=True).last.click()
    modal(page).wait_for(state="detached", timeout=8000)


def pick_size_color(page):
    page.get_by_role("button", name="Đỏ", exact=True).first.click()
    page.get_by_role("button", name="41", exact=True).first.click()


def logout(page):
    page.get_by_role("button", name="Đăng xuất", exact=True).first.click()
    page.wait_for_timeout(500)


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context()
    page = ctx.new_page()
    page.on("pageerror", lambda e: print("PAGEERROR:", e))

    # ---- f1. Hồi quy: chưa đăng nhập thêm giỏ bị chặn ----
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).wait_for(timeout=15000)
    pick_size_color(page)
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).click()
    modal(page).wait_for(timeout=5000)
    check("f1 thêm giỏ chưa đăng nhập bị chặn bằng modal",
          modal(page).get_by_text("Đăng nhập để thêm vào giỏ hàng").is_visible())
    check("f1b giỏ vẫn 0 món", cart_count(page) == 0, f"count={cart_count(page)}")

    # ---- a. Đơn hàng: đăng ký A -> COD -> /orders có đơn đúng ----
    register_in_modal(page, NAME_A, EMAIL_A)
    page.wait_for_timeout(800)
    check("a1 đăng nhập xong tự thêm món", cart_count(page) == 1, f"count={cart_count(page)}")
    page.keyboard.press("Escape")
    page.goto(f"{BASE}/cart")
    page.get_by_role("button", name="Đặt hàng", exact=True).wait_for(timeout=10000)
    page.get_by_role("button", name="Đặt hàng", exact=True).click()
    page.get_by_text("Đặt hàng thành công!").wait_for(timeout=10000)
    check("a2 COD đặt hàng thành công", True)
    check("a3 giỏ về 0 sau đặt hàng", cart_count(page) == 0, f"count={cart_count(page)}")
    page.get_by_role("link", name="Xem lịch sử đơn hàng").click()
    page.get_by_role("heading", name="Lịch sử đơn hàng").wait_for(timeout=10000)
    body = page.locator("body").inner_text()
    check("a4 đơn có mã VEL-", "VEL-" in body)
    check("a6 đơn có đúng tổng 2.490.000 ₫", "2.490.000 ₫" in body)
    check("a7 đơn ghi đúng phương thức COD", "COD" in body)
    check("a8 đơn có trạng thái Đã đặt", "Đã đặt" in body)
    # Mở chi tiết đơn: bấm vào mã đơn (tên món chỉ hiện khi mở rộng)
    page.locator("button", has_text="VEL-").first.click()
    page.wait_for_timeout(400)
    check("a5 đơn có đúng món",
          page.get_by_role("link", name="Giày Chạy Velocity Pro").first.is_visible())
    check("a9 mở chi tiết đơn thấy dòng món",
          page.get_by_text("Đỏ / Size 41 × 1").is_visible())

    # ---- a10. Tài khoản B không thấy đơn của A ----
    logout(page)
    page.goto(f"{BASE}/orders")
    page.get_by_role("button", name="Đăng nhập để xem đơn hàng").click()
    register_in_modal(page, NAME_B, EMAIL_B)
    page.get_by_role("heading", name="Lịch sử đơn hàng").wait_for(timeout=10000)
    check("a10 tài khoản B không thấy đơn của A",
          page.get_by_text("Chưa có đơn hàng nào", exact=True).is_visible())

    # ---- b. Yêu thích ----
    page.goto(f"{BASE}/products")
    page.get_by_role("button", name="Thích Giày Chạy Flex Air", exact=True).wait_for(timeout=15000)
    page.get_by_role("button", name="Thích Giày Chạy Flex Air", exact=True).click()
    page.wait_for_timeout(500)
    check("b1 tim được khi đã đăng nhập",
          page.get_by_role("button", name="Bỏ thích Giày Chạy Flex Air", exact=True).is_visible())
    check("b2 badge yêu thích trên navbar = 1", wishlist_count(page) == 1,
          f"count={wishlist_count(page)}")
    page.goto(f"{BASE}/wishlist")
    page.get_by_role("heading", name="Giày Chạy Flex Air").wait_for(timeout=10000)
    check("b3 /wishlist thấy món đã thích",
          page.get_by_role("heading", name="Giày Chạy Flex Air").is_visible())
    page.reload()
    page.wait_for_timeout(500)
    check("b4 refresh vẫn còn món trong /wishlist",
          page.get_by_role("heading", name="Giày Chạy Flex Air").is_visible())
    page.get_by_role("button", name="Xóa Giày Chạy Flex Air khỏi yêu thích").click()
    page.wait_for_timeout(500)
    check("b5 bỏ thích được, /wishlist trống",
          page.get_by_text("Chưa có sản phẩm yêu thích").is_visible())
    # Chưa đăng nhập bấm tim -> modal
    logout(page)
    page.goto(f"{BASE}/products")
    page.get_by_role("button", name="Thích Giày Chạy Flex Air", exact=True).wait_for(timeout=15000)
    page.get_by_role("button", name="Thích Giày Chạy Flex Air", exact=True).click()
    modal(page).wait_for(timeout=5000)
    check("b6 chưa đăng nhập bấm tim hiện modal",
          modal(page).get_by_text("Đăng nhập để lưu sản phẩm yêu thích").is_visible())
    page.get_by_role("button", name="Đóng").click()

    # ---- c. Đánh giá ----
    # Đăng nhập lại bằng tài khoản B qua modal tim
    page.get_by_role("button", name="Thích Giày Chạy Flex Air", exact=True).click()
    login_in_modal(page, EMAIL_B)
    page.wait_for_timeout(500)
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_text("Viết đánh giá của bạn").wait_for(timeout=15000)
    page.get_by_role("button", name="5 sao", exact=True).click()
    page.get_by_label("Nội dung đánh giá").fill("Giày nhẹ, đế êm, chạy rất thích!")
    page.get_by_role("button", name="Gửi đánh giá").click()
    page.get_by_text("Cảm ơn bạn! Đánh giá của bạn đã được đăng.").wait_for(timeout=5000)
    check("c1 đăng nhập viết đánh giá 5 sao thành công", True)
    check("c2 đánh giá hiện trong danh sách",
          page.get_by_text("Giày nhẹ, đế êm, chạy rất thích!").is_visible())
    check("c3 tên người viết hiện đúng", page.get_by_text(NAME_B).first.is_visible())
    # Chưa đăng nhập bấm gửi đánh giá -> modal
    # (logout đẩy về trang chủ nên quay lại trang chi tiết trước)
    logout(page)
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_text("Viết đánh giá của bạn").wait_for(timeout=15000)
    page.get_by_label("Nội dung đánh giá").fill("Đánh giá khi chưa đăng nhập")
    page.get_by_role("button", name="Gửi đánh giá").click()
    modal(page).wait_for(timeout=5000)
    check("c4 chưa đăng nhập bấm gửi đánh giá hiện modal",
          modal(page).get_by_text("Đăng nhập để viết đánh giá").is_visible())
    page.get_by_role("button", name="Đóng").click()

    # ---- d. Lọc giá ----
    page.goto(f"{BASE}/products")
    page.get_by_role("heading", name="Tất cả sản phẩm").wait_for(timeout=15000)
    page.get_by_label("Giá tối thiểu").fill("1000000")
    page.get_by_label("Giá tối đa").fill("2000000")
    page.wait_for_timeout(700)
    n = page.locator("article").count()
    check("d1 lọc 1.000.000–2.000.000 còn 3 món", n == 3, f"count={n}")
    page.get_by_label("Tìm sản phẩm").fill("Giày")
    page.wait_for_timeout(700)
    n = page.locator("article").count()
    check("d2 lọc giá + tìm 'Giày' còn 2 món", n == 2, f"count={n}")
    page.get_by_role("button", name="Xóa lọc").click()
    page.wait_for_timeout(700)
    n = page.locator("article").count()
    check("d3 xóa lọc về đủ 12 món", n == 12, f"count={n}")

    # ---- e. Đã xem gần đây ----
    page.evaluate("localStorage.removeItem('velocity-recently-viewed')")
    page.goto(f"{BASE}/products/flex-air")
    page.get_by_role("heading", name="Giày Chạy Flex Air").wait_for(timeout=15000)
    page.goto(f"{BASE}/products/court-dominator")
    page.get_by_role("heading", name="Giày Bóng Rổ Court Dominator").wait_for(timeout=15000)
    page.goto(f"{BASE}/")
    page.get_by_role("heading", name="Đã xem gần đây").wait_for(timeout=15000)
    section = page.locator("section:has(h2:text-is('Đã xem gần đây'))")
    text = section.inner_text()
    check("e1 trang chủ hiện mục Đã xem gần đây", "Đã xem gần đây" in text)
    check("e2 có đúng 2 món", section.locator("article").count() == 2,
          f"count={section.locator('article').count()}")
    check("e3 món mới nhất (Court Dominator) đứng trước",
          text.index("Court Dominator") < text.index("Flex Air"))

    # ---- f2. Hồi quy: đăng nhập -> thêm giỏ -> đăng xuất -> thanh toán bị chặn ----
    page.goto(f"{BASE}/products/velocity-pro")
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).wait_for(timeout=15000)
    pick_size_color(page)
    page.get_by_role("button", name="Thêm vào giỏ", exact=True).click()
    login_in_modal(page, EMAIL_B)
    page.wait_for_timeout(800)
    check("f2a đăng nhập xong thêm giỏ được", cart_count(page) == 1,
          f"count={cart_count(page)}")
    # Đóng ngăn kéo giỏ (mở ra khi thêm giỏ) kẻo che nút Đăng xuất
    close_cart = page.get_by_label("Đóng giỏ hàng")
    if close_cart.is_visible():
        close_cart.click()
        page.wait_for_timeout(400)
    logout(page)
    page.goto(f"{BASE}/cart")
    page.get_by_role("button", name="Đặt hàng", exact=True).wait_for(timeout=10000)
    page.get_by_role("button", name="Đặt hàng", exact=True).click()
    modal(page).wait_for(timeout=5000)
    check("f2b sau đăng xuất, thanh toán bị chặn bằng modal",
          modal(page).get_by_text("Đăng nhập để thanh toán").is_visible())
    check("f2c không thấy bước QR khi chưa đăng nhập",
          not page.get_by_text("Quét mã để thanh toán").is_visible())

    # ---- f3. Trang chính tải được, 0 kicker trong bản build ----
    page.goto(f"{BASE}/")
    page.get_by_text("Sản phẩm nổi bật").wait_for(timeout=15000)
    check("f3a trang chủ tải được", True)
    page.goto(f"{BASE}/cart")
    page.get_by_text("Giỏ hàng của bạn").wait_for(timeout=15000)
    check("f3b trang giỏ tải được", True)
    import pathlib
    html = pathlib.Path("out/index.html").read_text()
    kickers = sum(html.count(k) for k in
                  ["Được yêu thích nhất", "Ưu đãi có hạn"])
    standalone = html.count(">Danh mục<")
    check("f3c out/index.html 0 kicker", kickers == 0 and standalone == 0,
          f"kickers={kickers} standalone={standalone}")

    browser.close()

print()
fails = [r for r in results if not r[1]]
print(f"TOTAL: {len(results) - len(fails)}/{len(results)} pass")
sys.exit(1 if fails else 0)
