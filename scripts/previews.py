"""Plan captures, then publish only validated WebP files returned by Docker."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from datetime import datetime, timezone, timedelta


def due(card, now):
    if card.get("image"):
        return False
    last = datetime.fromisoformat(card.get("captured","1970-01-01T00:00:00+00:00"))
    pushed = datetime.fromisoformat(card.get("pushed","1970-01-01T00:00:00+00:00").replace("Z","+00:00"))
    return (not card.get("shot") or "hover" not in card or now-last>=timedelta(days=7) or
            (last<pushed+timedelta(minutes=5) and now>=pushed+timedelta(minutes=5)))


def capture(url):
    args = ["docker","run","--pull=never","--rm","-i","--read-only","--cap-drop=ALL",
            "--security-opt=no-new-privileges","--memory=2g","--cpus=2","--pids-limit=256",
            "--tmpfs","/tmp:size=512m,mode=1777","--shm-size=512m","portfolio-camera"]
    result = subprocess.run(args,input=(url+"\n").encode(),stdout=subprocess.PIPE,timeout=75,check=True)
    stream=result.stdout
    first_end=int.from_bytes(stream[4:8],"little")+8
    still,hover=stream[:first_end],stream[first_end:]
    validate(still)
    if hover:
        validate(hover)
    return still, hover


def validate(data):
    if not (1000<len(data)<=2000000 and data[:4]==b"RIFF" and data[8:12]==b"WEBP"
            and int.from_bytes(data[4:8],"little")+8==len(data)):
        raise ValueError("Invalid WebP")


def update(dest, now, camera=capture):
    cards = json.loads(dest.read_text())
    folder = dest.parent/"previews"
    folder.mkdir(exist_ok=True)
    failures=0
    for card in cards:
        if not due(card, now):
            continue
        try:
            data, hover = camera(card["live"])
        except (OSError, subprocess.SubprocessError, ValueError) as err:
            failures+=1
            print(f"::warning::Preview failed for {card['repo']} ({type(err).__name__})")
            continue
        digest=hashlib.sha256(data).hexdigest()
        (folder/(digest+".webp")).write_bytes(data)
        card["hover"]=None
        if hover:
            card["hover"]=hashlib.sha256(hover).hexdigest()
            (folder/(card["hover"]+".webp")).write_bytes(hover)
        card.update(shot=digest,captured=now.isoformat(timespec="seconds"))
        print("Captured",card["repo"],len(data),"bytes")
    used={p.get(key) for p in cards for key in ("shot","hover")}
    for file in folder.glob("*.webp"):
        if file.stem not in used:
            file.unlink()
    dest.write_text(json.dumps(cards,indent=2)+"\n")
    return failures


if __name__=="__main__":
    args=sys.argv[1:]
    path=Path(args[0])
    if "--at" in args:
        at=args[args.index("--at")+1]
        now=datetime.fromisoformat(at.replace("Z","+00:00"))
    else:
        now=datetime.now(timezone.utc)
    if "--plan" in args:
        print("needed="+str(any(due(c,now) for c in json.loads(path.read_text()))).lower())
    else:
        sys.exit(bool(update(path,now)))
