# Build the GHS Planner into ONE self-contained index.html (this is what you publish
# as a Claude artifact). Uses src/personal.js if it exists, otherwise the example.
#   python3 build.py
import pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src = here / 'src'
personal = 'personal.js' if (src / 'personal.js').exists() else 'personal.example.js'
if personal == 'personal.example.js':
    print('NOTE: src/personal.js not found, building with the EXAMPLE schedule.', file=sys.stderr)
css = (src/'app.css').read_text()
js = '\n'.join((src/f).read_text() for f in [personal,'school.js','core.js','ui1.js','ui3.js','ui4.js','buddy.js','ui5.js','ui2.js'])
js = js.replace('</script', '<\\/script')
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GHS Planner</title>
<meta name="color-scheme" content="light dark">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script type="application/json" id="claude-artifacts-manifest">{{"permissions": ["menu-bar", "notifications", "shortcuts", "full-access"]}}</script>
<style>
{css}
</style>
</head>
<body>
<noscript>GHS Planner needs JavaScript.</noscript>
<script>
window.addEventListener('error', e => {{ const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#c92a2a;color:#fff;padding:10px 12px;border-radius:10px;font:13px system-ui'; d.textContent = 'Planner error: ' + (e.message || e.error) + ' (line ' + e.lineno + ')'; document.body.appendChild(d); }});
</script>
<script>
{{
{js}
}}
</script>
</body>
</html>
'''
out = here / 'index.html'; out.write_text(html)
print(out, len(html)//1024, 'KB', 'using', personal)
