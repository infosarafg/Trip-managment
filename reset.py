"""روابط استعادة كلمة المرور: موقّعة، صالحة ساعة، وتُستعمل مرة واحدة."""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

import mailer

LAST = {}
SECRET = None


def _secret():
    global SECRET
    SECRET = SECRET or (os.environ.get("RESET_SECRET") or secrets.token_hex(32)).encode()
    return SECRET


def _user(data, email):
    for u in (data or {}).get("clients", []) + (data or {}).get("emps", []):
        if str(u.get("email", "")).lower() == email:
            return u


def _sign(payload, user):
    # دخول كلمة المرور الحالية في التوقيع يُبطل الرابط بعد تغييرها
    return hmac.new(_secret(), f"{payload}|{user.get('pw', '')}".encode(), hashlib.sha256).hexdigest()


def request(data, email):
    email = str(email).strip().lower()
    user = _user(data, email)
    if not user or time.time() - LAST.get(email, 0) < 120:
        return
    LAST[email] = time.time()
    payload = base64.urlsafe_b64encode(json.dumps([email, int(time.time()) + 3600]).encode()).decode()
    link = f"{os.environ.get('SITE_URL', 'http://localhost:8000')}/reset.html#{payload}.{_sign(payload, user)}"
    title = "استعادة كلمة المرور"
    text = "اضغط الزر لتعيين كلمة مرور جديدة. الرابط صالح لمدة ساعة. إذا لم تطلب ذلك فتجاهل الرسالة."
    mailer.send_all([(email, user.get("first_name"), title, mailer.layout(title, text, link, "تعيين كلمة المرور"))])


def apply(data, token, password):
    """يعدّل data ويعيد True إذا كان الرابط صحيحاً."""
    try:
        payload, sig = str(token).split(".")
        email, exp = json.loads(base64.urlsafe_b64decode(payload))
        user = _user(data, email)
        if not user or exp < time.time() or not hmac.compare_digest(sig, _sign(payload, user)):
            return False
    except (ValueError, TypeError):
        return False
    if not isinstance(password, str) or len(password) < 8:
        return False
    # نفس صيغة STORE.hash في js/store.js
    user["pw"] = base64.b64encode(("sf$" + password).encode()).decode()
    return True
