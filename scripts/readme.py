"""Extract plain-text gallery copy and technology labels from a public README."""
import html
import re
import textwrap

SUMMARY = re.compile(r"^(?:project )?(?:overview|about|summary|description|introduction)\b", re.I)
STACK = re.compile(r"^(?:tech(?:nology)? stack|stack|technologies|built (?:with|using)|tools (?:and|&) technologies|frameworks|dependencies)\b", re.I)
STACK_LINE = re.compile(r"^(?:tech(?:nology)? stack|stack|technologies|built (?:with|using)|tools (?:and|&) technologies|frameworks|dependencies)\s*:", re.I)
TABLE_SEP = re.compile(r"^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$")
TABLE_TECH_COL = re.compile(r"^(?:tech(?:nology|nologies)?|tools?|frameworks?|libraries|library|languages?|packages?|stack|dependenc(?:y|ies)|name)\b", re.I)
SKIP = re.compile(r"^(?:install|setup|getting started|quick start|roadmap|planned|future|credits|license|contributing|references|local development|commands|acknowledg|prerequisites|requirements|known limitations|browser support|testing|deployment|table of contents)", re.I)
FEATURE = re.compile(r"^(?:(?:key|main|core) )?(?:features|highlights|capabilities|use cases|what it does|functionality)\b", re.I)
NAMES = """React Native|React|Next.js|Nuxt.js|Vue.js|Angular|SvelteKit|Svelte|Astro|SolidJS|Remix|Preact|Redux|Zustand|Tailwind CSS|Bootstrap|Material UI|Sass|HTML|CSS|TypeScript|JavaScript|JSX|Vite|Webpack|Node.js|Express|NestJS|Fastify|Bun|Deno|Django|FastAPI|Flask|Python|Spring Boot|Spring|Java|Kotlin|Scala|ASP.NET Core|.NET|C#|C++|Rust|Go|Ruby on Rails|Ruby|PHP|Laravel|Flutter|Dart|SwiftUI|Swift|Firebase|Firestore|Supabase|MongoDB|PostgreSQL|MySQL|SQLite|Redis|DynamoDB|MariaDB|SQLAlchemy|Prisma|GraphQL|REST API|Socket.IO|WebSockets|Docker|Kubernetes|AWS|Azure|Google Cloud|Vercel|Netlify|GitHub Pages|Three.js|WebGL|GLSL|Canvas 2D|Canvas|SVG|IndexedDB|Web Audio|WebCodecs|PWA|TensorFlow|PyTorch|scikit-learn|Pandas|NumPy|OpenCV|Streamlit|Jupyter|Power BI|OpenAI|LangChain|Hugging Face|MQTT|ESP32|Arduino|Unity|Godot|Playwright|Jest|Vitest|Cypress""".split("|")
ALIASES = {name.lower():name for name in NAMES}
ALIASES.update({"react.js":"React","reactjs":"React","vue":"Vue.js","nextjs":"Next.js",
                "nodejs":"Node.js","express.js":"Express","postgres":"PostgreSQL",
                "tailwind":"Tailwind CSS","html5":"HTML","css3":"CSS","es modules":"JavaScript",
                "webgl1":"WebGL","webgl2":"WebGL","golang":"Go","canvas2d":"Canvas 2D"})
TECH = re.compile(r"(?<![\w.])(?:" + "|".join(map(re.escape,sorted(ALIASES,key=len,reverse=True))) + r")(?!\w)",re.I)


def plain(line):
    line = re.sub(r"\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)", "", line)
    line = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", line)
    line = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", line)
    line = re.sub(r"<[^>]*>|https?://\S+|[*`~]|__","",line)
    return " ".join(html.unescape(line).strip(" >|-\t").split())


def strip_fences(text):
    out = []
    fence_char = ""
    fence_len = 0
    for line in text.splitlines():
        if not fence_char:
            match = re.match(r"^ {0,3}(`{3,}|~{3,})", line)
            if match:
                fence_char, fence_len = match.group(1)[0], len(match.group(1))
                out.append("")
                continue
            out.append(line)
        elif re.match(rf"^ {{0,3}}{re.escape(fence_char)}{{{fence_len},}}\s*$", line):
            fence_char = ""
            fence_len = 0
            out.append("")
    return "\n".join(out)


def blocks(text):
    text = text[:150000].replace("\r\n", "\n")
    text = re.sub(r"\A---\s*\n.*?\n---\s*\n", "", text, flags=re.S)
    text = re.sub(r"<!--.*?-->|<(script|style)\b[^>]*>.*?</\1>", "", text, flags=re.I|re.S)
    text = strip_fences(text)
    section = ""
    for block in re.split(r"\n\s*\n|\n(?=#{1,6} |[-*+] )", text):
        lines = block.strip().splitlines()
        if not lines:
            continue
        if re.match(r"^#{1,6}\s", lines[0]):
            section = re.sub(r"^\W+", "", plain(lines.pop(0)))
            if not any(p.match(section) for p in (STACK, SKIP, SUMMARY, FEATURE)) and not section.lower().startswith("architecture"):
                section = "" if block.strip().startswith("# ") else "other"
        if not lines or SKIP.match(section):
            continue
        if lines[0].lstrip().startswith("|") and len(lines) >= 2 and TABLE_SEP.match(lines[1]):
            header = [plain(cell) for cell in lines[0].strip().strip("|").split("|")]
            first_is_tech = len(header) >= 2 and bool(TABLE_TECH_COL.match(header[0])) and not TABLE_TECH_COL.match(header[1])
            for raw_row in lines[2:]:
                cells = [plain(cell) for cell in raw_row.strip().strip("|").split("|")]
                if not any(cells):
                    continue
                if STACK.match(section):
                    picked = [cells[0]] if first_is_tech else cells[1:] if len(cells) >= 2 else cells
                    value = ", ".join(cell for cell in picked if cell)
                else:
                    value = plain(raw_row)
                if value:
                    yield section, value
            continue
        for line in lines if lines[0].startswith("|") else [" ".join(lines)]:
            value = plain(line)
            if value:
                yield section, value


def shorten(text,limit):
    if len(text)<=limit:
        return text
    sentence=re.split(r"(?<=[.!?])\s+",text,maxsplit=1)[0]
    if 30<=len(sentence)<=limit:
        return sentence
    clause=re.split(r", (?:alongside|including|with support for|featuring)\b|; ",text)[0]
    if 40<=len(clause)<limit:
        return clause.rstrip(",")+"."
    return textwrap.shorten(text,width=limit,placeholder="…")


def extract(text):
    summaries,features=[],[]
    labels=[[],[],[]]
    for section,line in blocks(text):
        explicit=bool(STACK.match(section) or STACK_LINE.match(line))
        overview=SUMMARY.match(section)
        if not explicit and len(line)>=15 and re.search(r"[a-zA-Z]",line) and "|" not in line and not re.match(
                r"^(?:live|demo|preview|website|documentation|badges|status|open the|download|screenshots?|click here|npm |git clone|copyright)\b",line,re.I):
            if FEATURE.match(section):
                features.append(line)
            elif overview or section == "":
                summaries.append((0 if overview else 1,line))
        priority=0 if explicit else 1 if overview or section.lower().startswith("architecture") or (summaries and line==summaries[0][1]) else 2
        if "|" in line and not explicit:
            continue
        line=re.sub(r"\b(?:without|no|not using|instead of|replaced) [^,;.]+","",line,flags=re.I)
        detected=[]
        for match in TECH.finditer(line):
            word=match.group()
            if word.lower() in {"ruby","azure","spring","go","remix","unity","rust","dart","swift","bun","express"} and not explicit and not re.search(r"\b(?:built|using|uses|written|powered|implemented|framework|language|stack|hosted)\b",line,re.I):
                continue
            if word.lower()=="go" and word!="Go":
                continue
            detected.append((match.start(),ALIASES[word.lower()]))
        if explicit:
            tail_start = line.index(":") + 1 if ":" in line else 0
            for part_match in re.finditer(r"[^,|•·]+", line[tail_start:]):
                part = part_match.group().strip()
                if not TECH.search(part) and re.fullmatch(r"[A-Z][A-Za-z0-9.+#-]{1,22}",part) and part.lower() not in {
                        "layer","frontend","backend","database","language","framework","tools","platform","hosting","technology","purpose","stack","libraries","version","testing","styling","deployment"}:
                    detected.append((tail_start + part_match.start(), part))
        labels[priority].extend(name for _,name in sorted(detected))
    tags=list(dict.fromkeys(labels[0] or labels[1]+labels[2]))
    if not labels[0]:
        # Prefer application technologies over file formats and test runners.
        tags.sort(key=lambda tag: tag in {"HTML","CSS","Playwright","Jest","Vitest","Cypress","GitHub Pages"})
    if "Canvas 2D" in tags and "Canvas" in tags:
        tags.remove("Canvas")
    lead=min(summaries,key=lambda item:item[0])[1] if summaries else next(iter(features),"")
    lead=re.sub(r"\s+v\d+(?:\.\d+)+(?= is )","",lead)
    intro=shorten(lead,220)
    detail=shorten(lead,420)
    for feature in features:
        if feature!=lead and len(detail)+len(feature)<380 and len(feature)<155:
            detail=detail.rstrip(".")+". "+feature.rstrip(".")+"."
            break
    return {"intro":intro,"detail":detail if detail!=intro else "","tags":tags[:8],"explicitStack":bool(labels[0])}
