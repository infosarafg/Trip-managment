"""إرسال البريد عبر Brevo (بدون مكتبات إضافية)."""
import html
import json
import os
import threading
import urllib.error
import urllib.request

# حسابات العرض التجريبي: عناوين وهمية لا نراسلها حتى لا ترتد وتضر بسمعة حسابك
DEMO = {"mohamed@mail.com", "sara@mail.com", "youcef@mail.com", "amina@mail.com", "yacine@mail.com"}


def _post(to, name, subject, content):
    key, sender = os.environ.get("BREVO_API_KEY"), os.environ.get("MAIL_FROM")
    if not key or not sender:
        print("[mail] BREVO_API_KEY / MAIL_FROM missing in .env - not sent")
        return
    body = {
        "sender": {"email": sender, "name": os.environ.get("MAIL_FROM_NAME", "سفريات")},
        "to": [{"email": to, "name": name or to}],
        "subject": subject,
        "htmlContent": content,
    }
    req = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(body).encode(),
        headers={"api-key": key, "Content-Type": "application/json", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            print("[mail] sent", ascii(to), res.status)
    except urllib.error.HTTPError as e:
        print("[mail] Brevo refused", e.code, ascii(e.read().decode(errors="replace")))
    except OSError as e:
        print("[mail] network error", ascii(e))


def layout(title, text, link=None, label="فتح الموقع"):
    url = link or os.environ.get("SITE_URL", "http://localhost:8000") + "/login.html"
    text = html.escape(str(text)).replace("\n", "<br>")
    return (
        '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:520px;margin:auto;'
        'border:1px solid #dde8e2;border-radius:12px;overflow:hidden;text-align:right">'
        '<div style="background:#14744f;color:#fff;padding:18px 24px;font-size:20px">سفريات</div>'
        f'<div style="padding:24px;color:#17241e"><h2 style="margin-top:0">{html.escape(str(title))}</h2>'
        f'<p style="line-height:1.9">{text}</p><p><a href="{html.escape(url)}" '
        'style="display:inline-block;background:#14744f;color:#fff;padding:10px 22px;'
        f'border-radius:8px;text-decoration:none">{label}</a></p></div></div>'
    )


def send_all(mails):
    """mails: قائمة (to, name, subject, html). تُرسل في الخلفية حتى لا يتجمد الموقع."""
    mails = [m for m in mails if m[0] and m[0].lower() not in DEMO]
    if mails:
        threading.Thread(target=lambda: [_post(*m) for m in mails]).start()


def from_changes(old, new):
    """رسالة لكل إشعار جديد للزبون، ولكل رسالة جديدة منه إلى الوكالة."""
    if not old:
        return
    try:
        clients = {c["id_client"]: c for c in new.get("clients", [])}
        mails = []

        def fresh(key):
            seen = {(x.get("id"), x.get("cl")) for x in old.get(key, [])}
            return [x for x in new.get(key, []) if (x.get("id"), x.get("cl")) not in seen]

        for n in fresh("notif"):
            c = clients.get(n.get("cl"))
            if c:
                title = n.get("title") or "إشعار جديد"
                mails.append((c.get("email"), c.get("first_name"), title, layout(title, n.get("msg", ""))))
        admin = os.environ.get("ADMIN_EMAIL")
        for m in fresh("msgs"):
            c = clients.get(m.get("cl"), {})
            who = f"{c.get('first_name', '')} {c.get('last_name', '')} ({c.get('email', '')})"
            title = f"رسالة جديدة: {m.get('sub', '')}"
            mails.append((admin, "الإدارة", title, layout(title, f"من: {who}\n\n{m.get('body', '')}")))
        send_all(mails[:100])
    except (AttributeError, KeyError, TypeError) as e:
        print("[mail] unexpected data", ascii(e))
