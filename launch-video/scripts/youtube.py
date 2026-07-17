#!/usr/bin/env python3
"""
YouTube Data API helper for the launch-video pipeline.

The upload itself is done by the `youtubeuploader` CLI (resumable, robust). This script covers
everything else against the Data API, all reusing a Go-oauth2-format token cache (`request.token`)
and refreshing the access token automatically:

  exchange  --code CODE            first-time: trade an auth code for a token cache (with refresh token)
  status    --id VIDEO_ID          print title / privacy / uploadStatus / channelTitle
  privacy   --id VIDEO_ID --to X   set privacyStatus (public | unlisted | private)
  meta      --id VIDEO_ID --meta meta.json   update title / description / tags

Common flags: --secrets <client_secret.json>  --cache request.token

Why manual `exchange` exists: youtubeuploader registers redirect http://localhost (port 80) but
listens on 8080, so the browser redirect can 404 even though consent succeeded. Grab the `code=`
param from that failed URL and pass it here.

Secrets / tokens are read at runtime and never printed.
"""
import argparse, datetime, json, sys, urllib.parse, urllib.request


def load_client(secrets_path):
    d = json.load(open(secrets_path))
    return d[list(d.keys())[0]]  # unwrap the "installed"/"web" wrapper


def post_form(url, form):
    data = urllib.parse.urlencode(form).encode()
    with urllib.request.urlopen(url, data=data) as r:
        return json.load(r)


def save_cache(cache_path, access, refresh, expires_in, existing=None):
    tok = existing or {}
    tok["access_token"] = access
    if refresh:
        tok["refresh_token"] = refresh
    tok["token_type"] = "Bearer"
    tok["expiry"] = (
        datetime.datetime.now(datetime.timezone.utc)
        + datetime.timedelta(seconds=expires_in)
    ).isoformat()
    json.dump(tok, open(cache_path, "w"))
    return tok


def fresh_access(secrets_path, cache_path):
    """Refresh and persist the access token; return it."""
    c = load_client(secrets_path)
    tok = json.load(open(cache_path))
    r = post_form("https://oauth2.googleapis.com/token", {
        "client_id": c["client_id"], "client_secret": c["client_secret"],
        "refresh_token": tok["refresh_token"], "grant_type": "refresh_token",
    })
    save_cache(cache_path, r["access_token"], tok.get("refresh_token"),
               r.get("expires_in", 3600), existing=tok)
    return r["access_token"]


def api(method, url, access, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={
        "Authorization": f"Bearer {access}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def cmd_exchange(a):
    c = load_client(a.secrets)
    r = post_form("https://oauth2.googleapis.com/token", {
        "code": a.code, "client_id": c["client_id"], "client_secret": c["client_secret"],
        "redirect_uri": "http://localhost", "grant_type": "authorization_code",
    })
    save_cache(a.cache, r["access_token"], r.get("refresh_token"), r.get("expires_in", 3600))
    print(f"token cached -> {a.cache}  (refresh_token: {'yes' if r.get('refresh_token') else 'NO'})")
    if not r.get("refresh_token"):
        print("WARNING: no refresh token returned. Revoke the app's access in the Google account "
              "and re-consent so Google issues a fresh refresh token.", file=sys.stderr)


def cmd_status(a):
    access = fresh_access(a.secrets, a.cache)
    d = api("GET", f"https://www.googleapis.com/youtube/v3/videos?part=snippet,status&id={a.id}", access)
    if not d.get("items"):
        print("no such video (or still processing)"); return
    it = d["items"][0]
    print("title:       ", it["snippet"]["title"])
    print("channel:     ", it["snippet"]["channelTitle"])
    print("privacy:     ", it["status"]["privacyStatus"])
    print("uploadStatus:", it["status"]["uploadStatus"])
    print("url:          https://youtu.be/" + a.id)


def cmd_privacy(a):
    access = fresh_access(a.secrets, a.cache)
    r = api("PUT", "https://www.googleapis.com/youtube/v3/videos?part=status", access,
            {"id": a.id, "status": {"privacyStatus": a.to}})
    print(f"{a.id} -> {r['status']['privacyStatus']}")


def cmd_meta(a):
    access = fresh_access(a.secrets, a.cache)
    m = json.load(open(a.meta))
    snippet = {"title": m["title"], "description": m["description"],
               "categoryId": m.get("categoryId", "28")}
    if m.get("tags"):
        snippet["tags"] = m["tags"]
    r = api("PUT", "https://www.googleapis.com/youtube/v3/videos?part=snippet", access,
            {"id": a.id, "snippet": snippet})
    print("updated title:", r["snippet"]["title"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--secrets", required=True)
    ap.add_argument("--cache", default="request.token")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("exchange"); p.add_argument("--code", required=True); p.set_defaults(fn=cmd_exchange)
    p = sub.add_parser("status");   p.add_argument("--id", required=True);   p.set_defaults(fn=cmd_status)
    p = sub.add_parser("privacy");  p.add_argument("--id", required=True)
    p.add_argument("--to", required=True, choices=["public", "unlisted", "private"]); p.set_defaults(fn=cmd_privacy)
    p = sub.add_parser("meta");     p.add_argument("--id", required=True)
    p.add_argument("--meta", required=True); p.set_defaults(fn=cmd_meta)

    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
