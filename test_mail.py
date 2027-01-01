"""تجربة سريعة: python test_mail.py your@email.com"""
import sys

import mailer
import server  # noqa: F401  (يقرأ ملف .env)

to = sys.argv[1]
mailer.send_all([(to, "تجربة", "رسالة تجريبية من سفريات", mailer.layout("تجربة", "الإرسال يعمل ✅"))])
