from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent
files='index.html admin.html admin.js import.js questions.xlsx catalog.js cloud.js account.js words.js growth.js practice.js pal.js study.js growth.css study.css course.js english2.js math2.js politics.js galaxy.js lessons.js organization.js operating-system.js advanced.js stars.js stars.css whale.png'.split()
for file in files:
    if not (root/'dist'/file).is_file(): raise FileNotFoundError(file)
with ZipFile(root/'Day100-public.zip','w',ZIP_DEFLATED) as out:
    for file in files: out.write(root/'dist'/file,file)
print('Ready: Day100-public.zip')
