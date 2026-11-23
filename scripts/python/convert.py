import re
import json
from html.parser import HTMLParser

with open('extracted_landing.html') as f:
    html = f.read()

# Extract inner HTML of <x-dc> excluding <helmet>
body_match = re.search(r'<div style="background:#050608.*?(?=\n</x-dc>)', html, re.DOTALL)
if not body_match:
    print("Could not find body content")
    exit(1)

content = body_match.group(0)

# 1. Close tags like <img>, <br>
content = re.sub(r'<img(.*?)(?<!/)>', r'<img\1 />', content)
content = re.sub(r'<br(.*?)(?<!/)>', r'<br\1 />', content)

# 2. Convert class to className
content = content.replace('class=', 'className=')

# 3. Convert style="a: b; c: d" to style={{ a: 'b', c: 'd' }}
def style_replacer(m):
    style_str = m.group(1)
    parts = style_str.split(';')
    obj = {}
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if ':' not in p:
            continue
        key, val = p.split(':', 1)
        key = key.strip()
        val = val.strip()
        
        # CamelCase the key
        key_parts = key.split('-')
        key = key_parts[0] + ''.join(x.capitalize() for x in key_parts[1:])
        
        # Replace colors with CSS variables
        val = val.replace('#050608', 'var(--bg)')
        val = val.replace('#FFFFFF', 'var(--white)')
        val = val.replace('#E8EAED', 'var(--text-1)')
        val = val.replace('#9AA0A8', 'var(--text-2)')
        val = val.replace('#FBB614', 'var(--gold)')
        val = val.replace('#12151B', 'var(--su2)')
        val = val.replace('#0B0D11', 'var(--su)')
        val = val.replace('#1A1E26', 'var(--su3)')
        val = val.replace('rgba(255,255,255,0.08)', 'var(--border-1)')
        val = val.replace('rgba(255,255,255,0.14)', 'var(--border-2)')
        val = val.replace('rgba(255,255,255,0.22)', 'var(--border-3)')
        
        obj[key] = val
        
    # Serialize to JSON-like string for JSX
    # we want style={{ key: 'val', key2: 'val2' }}
    props = []
    for k, v in obj.items():
        # if v is purely a number we can leave it unquoted but for safety we quote everything
        v_str = f"'{v}'"
        props.append(f"{k}: {v_str}")
    
    return "style={{" + ", ".join(props) + "}}"

content = re.sub(r'style="([^"]*)"', style_replacer, content)

# Remove style-hover, style-focus, style-active since React doesn't support them natively without a wrapper or CSS
# We'll just remove them for now and rely on global CSS or add them to CSS.
# Actually, the user wants us to convert styles to use CSS classes where possible, or just remove the pseudo-styles for now if not strictly necessary, or I can add them to a styled-components/emotion. We'll strip them and add classes.
content = re.sub(r'style-hover="([^"]*)"', r'', content)
content = re.sub(r'style-focus="([^"]*)"', r'', content)
content = re.sub(r'style-active="([^"]*)"', r'', content)

# 4. Handle {{ variables }} and <sc-if>
content = re.sub(r'<sc-if value="\{\{ ([^\}]+) \}\}"[^>]*>', r'{ \1 && (', content)
content = content.replace('</sc-if>', ')}')

with open('react_converted.jsx', 'w') as out:
    out.write(content)
print("Converted successfully")
