import hashlib, hmac, os, re
from datetime import datetime, timezone
from flask import Flask, jsonify, request
import psycopg

app=Flask(__name__)
DB=os.environ.get("DATABASE_URL","").strip()
ORIGIN=os.environ.get("ALLOWED_ORIGIN","https://scoutone.com").rstrip("/")
UNSUB_SECRET=os.environ.get("UNSUB_SECRET","").encode()
EMAIL_RE=re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

def db():
    if not DB:
        raise RuntimeError("DATABASE_URL is not configured")
    return psycopg.connect(DB)

def token_for(email):
    if not UNSUB_SECRET:
        raise RuntimeError("UNSUB_SECRET is not configured")
    return hmac.new(UNSUB_SECRET,email.lower().encode(),hashlib.sha256).hexdigest()

@app.after_request
def cors(resp):
    resp.headers["Access-Control-Allow-Origin"]=ORIGIN
    resp.headers["Vary"]="Origin"
    resp.headers["Access-Control-Allow-Headers"]="Content-Type"
    resp.headers["Access-Control-Allow-Methods"]="POST,GET,OPTIONS"
    return resp

@app.get("/health")
def health():
    return jsonify({"ok":True})

@app.route("/signup",methods=["POST","OPTIONS"])
def signup():
    if request.method=="OPTIONS":
        return ("",204)
    origin=request.headers.get("Origin","").rstrip("/")
    if origin not in {ORIGIN,"https://scout-one-public.onrender.com"}:
        return jsonify({"error":"origin not allowed"}),403
    data=request.get_json(silent=True) or {}
    email=str(data.get("email","")).strip().lower()
    role=str(data.get("role","")).strip()[:100]
    use_case=str(data.get("use_case","")).strip()[:1500]
    consent=bool(data.get("consent",False))
    if not EMAIL_RE.match(email):
        return jsonify({"error":"valid email required"}),400
    if not consent:
        return jsonify({"error":"consent required"}),400
    now=datetime.now(timezone.utc)
    with db() as conn:
        with conn.cursor() as cur:
            cur.execute("""
            create table if not exists waitlist(
              id bigserial primary key,
              email text unique not null,
              role text not null default '',
              use_case text not null default '',
              status text not null default 'subscribed',
              source text not null default 'scoutone.com',
              consented_at timestamptz not null,
              unsubscribed_at timestamptz,
              created_at timestamptz not null default now()
            )
            """)
            cur.execute("""
            insert into waitlist(email,role,use_case,status,consented_at,source)
            values(%s,%s,%s,'subscribed',%s,%s)
            on conflict(email) do update set
              role=excluded.role,
              use_case=excluded.use_case,
              status='subscribed',
              consented_at=excluded.consented_at,
              unsubscribed_at=null
            """,(email,role,use_case,now,origin or "unknown"))
        conn.commit()
    return jsonify({"ok":True,"message":"You’re on the Scout One list."})

@app.get("/unsubscribe")
def unsubscribe():
    email=str(request.args.get("email","")).strip().lower()
    token=str(request.args.get("token",""))
    if not email or not hmac.compare_digest(token,token_for(email)):
        return "Invalid unsubscribe link.",400
    with db() as conn:
        with conn.cursor() as cur:
            cur.execute("update waitlist set status='unsubscribed',unsubscribed_at=%s where email=%s",(datetime.now(timezone.utc),email))
        conn.commit()
    return "You have been unsubscribed from Scout One marketing email."
