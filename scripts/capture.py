"""Capture one public demo in an isolated, disposable browser container."""
import asyncio
import io
import ipaddress
import socket
import sys
from urllib.parse import urlsplit

from PIL import Image, ImageStat
from playwright.async_api import async_playwright


async def relay(reader, writer):
    while chunk := await reader.read(65536):
        writer.write(chunk)
        await writer.drain()


def is_public_ip(raw_ip):
    addr = ipaddress.ip_address(raw_ip)
    if getattr(addr, "ipv4_mapped", None):
        addr = addr.ipv4_mapped
    return addr.is_global and not addr.is_multicast


async def tunnel(reader, writer):
    """Allow HTTPS through to pinned public addresses, including for redirects."""
    upstream = None
    try:
        header = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), 10)
        method, authority, _ = header.split(b"\r\n", 1)[0].decode("ascii").split()
        if method != "CONNECT":
            return
        parsed = urlsplit("//" + authority)
        if not parsed.hostname or parsed.port != 443 or parsed.username is not None or parsed.path:
            return
        addrs = await asyncio.get_running_loop().getaddrinfo(
            parsed.hostname, 443, family=socket.AF_UNSPEC, type=socket.SOCK_STREAM)
        ip = addrs[0][4][0]
        if not is_public_ip(ip):
            return
        remote, upstream = await asyncio.wait_for(asyncio.open_connection(ip, 443), 8)
        writer.write(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        await writer.drain()
        tasks = [asyncio.create_task(relay(reader,upstream)), asyncio.create_task(relay(remote,writer))]
        _, pending = await asyncio.wait(tasks,return_when=asyncio.FIRST_COMPLETED)
        for task in pending:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
    except (OSError, ValueError, asyncio.IncompleteReadError, asyncio.LimitOverrunError):
        pass
    finally:
        if upstream:
            upstream.close()
        writer.close()


async def capture(url):
    if urlsplit(url).scheme != "https":
        raise ValueError("Expected HTTPS")
    proxy = await asyncio.start_server(tunnel,"127.0.0.1",0)
    port = proxy.sockets[0].getsockname()[1]
    async with proxy, async_playwright() as pw:
        browser = await pw.chromium.launch(
            proxy={"server":f"http://127.0.0.1:{port}","bypass":"<-loopback>"},
            args=["--disable-quic","--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
                  "--enable-unsafe-swiftshader"])
        try:
            page = await browser.new_page(viewport={"width":1280,"height":800},
                                          accept_downloads=False,service_workers="block")
            async def restrict(route):
                req = route.request
                allowed_scheme = req.url.startswith(("https://", "data:", "blob:"))
                if req.method not in ("GET", "HEAD") or not allowed_scheme:
                    await route.abort()
                else:
                    await route.continue_()
            await page.route("**/*",restrict)
            page.on("popup",lambda popup: popup.close())
            response = await page.goto(url,wait_until="domcontentloaded",timeout=25000)
            if not response or not response.ok:
                raise ValueError("Demo failed to load")
            try:
                await page.wait_for_load_state("networkidle",timeout=6000)
            except Exception:
                pass
            await page.wait_for_timeout(3000)
            title = (await page.title()).lower()
            if any(x in title for x in ("just a moment","access denied","404 not found","page not found","security checkpoint")):
                raise ValueError("Error or challenge page")
            if await page.locator('input[type="password"]:visible').count():
                raise ValueError("Login page")
            png = await page.screenshot(animations="disabled",timeout=12000)
            picture = Image.open(io.BytesIO(png)).convert("RGB")
            if max(ImageStat.Stat(picture).stddev)<4:
                raise ValueError("Nearly blank preview")
            # A second optional frame shows actual content below the fold on hover.
            picture.save(sys.stdout.buffer,format="WEBP",quality=86)
            try:
                await page.evaluate("window.scrollTo({top: 660, behavior: 'instant'})")
                await page.wait_for_timeout(900)
                if await page.locator('input[type="password"]:visible').count():
                    return
                frame=await page.screenshot(animations="disabled",timeout=8000)
                detail=Image.open(io.BytesIO(frame)).convert("RGB")
                if max(ImageStat.Stat(detail).stddev)>4 and frame!=png:
                    detail.thumbnail((800,500))
                    detail.save(sys.stdout.buffer,format="WEBP",quality=78)
            except Exception:
                print("Optional hover frame unavailable",file=sys.stderr)
        finally:
            await browser.close()


if __name__=="__main__":
    asyncio.run(capture(sys.stdin.readline().strip()))
