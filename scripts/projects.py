"""Build the public gallery without running code from discovered repositories."""
import base64
import http.client
import ipaddress
import json
import os
from pathlib import Path
import re
import socket
import sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote, urljoin, urlsplit

OWNER = "Prajwal020"
UA = {"User-Agent": "Prajwal020-portfolio-gallery"}
LABEL = re.compile(r"\b(?:demo|live (?:site|app|website|preview|version|project|link|gallery)|try it|launch app|deployed (?:site|app|link)|view live)\b", re.I)
URL = re.compile(r'https://[^\s<>"\')\]]+', re.I)


def api(path, optional=False):
    headers = dict(UA)
    if os.getenv("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    conn = http.client.HTTPSConnection("api.github.com", timeout=15)
    try:
        conn.request("GET", path, headers=headers)
        response = conn.getresponse()
        if optional and response.status == 404:
            return None
        if response.status != 200:
            raise RuntimeError(f"GitHub API {response.status} for {path}")
        return json.load(response)
    finally:
        conn.close()


def demo_status(url, redirects=4):
    """Probe only public HTTPS sites. Pin the checked address and send no API credentials."""
    try:
        u = urlsplit(url)
        if (u.scheme != "https" or not u.hostname or u.username is not None or
                u.port not in (None, 443) or "\\" in url or len(url) > 1024 or
                u.hostname in {"github.com", "www.github.com", "api.github.com", "localhost"}):
            return False
        if u.hostname == "prajwal020.github.io" and u.path.lower().rstrip("/") == "/portfolio":
            return False
        addresses = socket.getaddrinfo(u.hostname, 443, socket.AF_INET, socket.SOCK_STREAM)
        ip = addresses[0][4][0]
        addr = ipaddress.ip_address(ip)
        if not addr.is_global or addr.is_multicast:
            return False
        conn = http.client.HTTPSConnection(u.hostname, timeout=8)
        conn._create_connection = lambda *a, **kw: socket.create_connection((ip,443),timeout=8)
        try:
            conn.request("GET", (u.path or "/") + ("?"+u.query if u.query else ""), headers=UA)
            response = conn.getresponse()
            if response.status in (301,302,303,307,308):
                target = response.getheader("Location")
                return demo_status(urljoin(url,target), redirects-1) if target and redirects else False
            if response.status in (408,429) or response.status >= 500:
                return None
            return (response.status == 200 and response.headers.get_content_type() in
                    ("text/html","application/xhtml+xml") and bool(response.read(1)))
        finally:
            conn.close()
    except (OSError,http.client.HTTPException):
        return None
    except (ValueError, UnicodeError):
        return False


def readme_links(text):
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    for line in text.splitlines():
        if not LABEL.search(line):
            continue
        for link in URL.findall(line):
            if "shields.io/" not in link and not re.search(r"\.(png|svg|gif|jpe?g|webp)$", link, re.I):
                yield link.rstrip(".,;`")


def project(repo, previous):
    name = repo["name"]
    candidates = []
    if repo.get("has_pages"):
        candidates.append(f"https://prajwal020.github.io/{name}/")
    if repo.get("homepage"):
        candidates.append(repo["homepage"].strip())
    path = f"/repos/{OWNER}/{name}"
    transient = False
    checked = set()
    for source in ("metadata","readme"):
        if source == "readme":
            doc = api(path+"/readme", optional=True)
            if doc:
                text = base64.b64decode(doc["content"]).decode("utf8", "replace")
                candidates.extend(readme_links(text))
        for link in dict.fromkeys(candidates):
            if link in checked or len(checked)>=6:
                continue
            checked.add(link)
            status = demo_status(link)
            if status is None and previous and previous["live"] == link:
                transient = True
            if not status:
                continue
            tags = list(dict.fromkeys(filter(None,[repo["language"],*repo["topics"]])))[:3]
            picture = api(path+"/contents/portfolio.webp",optional=True)
            card = dict(repo=name, live=link, pushed=repo["pushed_at"], tags=tags, intro=(repo["description"] or "")[:240])
            if isinstance(picture,dict) and picture.get("type")=="file" and picture["size"]<=2000000:
                card["image"]=picture["sha"]
            elif previous and previous["live"] == link and previous.get("shot"):
                card.update(shot=previous["shot"],captured=previous["captured"])
            return card
    return previous if transient else None


def main(dest):
    old = {p["repo"]:p for p in json.loads(dest.read_text())} if dest.exists() else {}
    repos = []
    page = 1
    while True:
        batch = api(f"/users/{OWNER}/repos?type=owner&per_page=100&page={page}")
        repos.extend(r for r in batch if not r["private"] and not r["archived"] and
                     not r["fork"] and r["name"].lower()!="portfolio" and "portfolio-hide" not in r["topics"])
        if len(batch)<100:
            break
        page+=1
    repos.sort(key=lambda r:r["created_at"],reverse=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        cards = list(filter(None,pool.map(lambda r:project(r,old.get(r["name"])),repos)))
    print("Published demos:", [p["repo"] for p in cards])
    dest.write_text(json.dumps(cards,indent=2)+"\n")


if __name__=="__main__":
    main(Path(sys.argv[1] if len(sys.argv)>1 else "projects.json"))
