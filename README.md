# سورس موقع الأستاذ عصام الشمري

هذا الفرع (`source`) بيه السورس فقط، وما ينشر على Render. الموقع المنشور هو فرع `main`، ومحتواه ناتج عن أمر البناء.

## البناء
```
git clone -b main   <repo> esam-site        # الصور الأصلية img/ موجودة بفرع main
git clone -b source <repo> esam-source
cd esam-source/site && npm ci && REPO=../../esam-site node build.mjs
```
الناتج مجلدين داخل `site/dist/`:
- `dist/site/` نسخة Render: صفحات بعناوين حقيقية (`/stars/` …)، تنسخ محتوياتها إلى جذر فرع `main`.
- `dist/artifact/index.html` نسخة الملف الواحد (مع لوحة التعديل).

## المكونات
- `site/src/data.json` المحتوى كله (الأسماء، القوائم، الدروس، الملازم، الأرقام).
- `site/src/js`, `site/src/css` الكود. الملفات `05-*` و`90-*` و`editor.css` خاصة بلوحة التعديل وما تنزل بنسخة Render.
- `site/src/pen.json` مسارات خط اليد (مشتقة من Playpen Sans Arabic، رخصة OFL موجودة بـ `site/src/OFL.txt`).
- `tools/` أدوات الفحص: `audit.py` يفحص كل الصفحات على كل القياسات، `serve_site.py` سيرفر محلي يشبه Render.
