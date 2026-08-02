import os
import glob

files = glob.glob('apps/web/src/pages/pn/*.tsx')

for file in files:
    with open(file, 'r') as f:
        content = f.read()
    
    # Fix store import
    content = content.replace('updateModuleData', 'updateField')
    # Fix the method call
    content = content.replace("updateField(id!, moduloId, { [field]: value });", "updateField(moduloId, field, value, 5);")
    content = content.replace("updateField(id!, moduloId, { [field]: String(value) });", "updateField(moduloId, field, String(value), 5);")
    
    # Fix API import
    content = content.replace("import { useApi } from '../../hooks/useApi';", "import { api } from '../../lib/api';")
    content = content.replace("  const api = useApi();\n", "")
    
    with open(file, 'w') as f:
        f.write(content)

print("Fixed files.")
