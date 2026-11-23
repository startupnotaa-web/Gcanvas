file = 'apps/web/src/components/GutMatrix.tsx'
with open(file, 'r') as f:
    content = f.read()

# Replace: {riscos.map((r, index) => (...)).sort((a, b) => (b.g * b.u * b.t) - (a.g * a.u * a.t))}
# Note: I need to do the sorting before mapping, or just fix it inline.
# Let's just fix it using replace_file_content tool
