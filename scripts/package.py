from pathlib import Path
import zipfile
from hashlib import sha256
root = Path(__file__).resolve().parents[1]
items = {
    'LICENSE':'LICENSE',
    'THIRD_PARTY.md':'THIRD_PARTY.md',
    'src/compiler/THIRD-PARTY-NOTICES.txt':'src/compiler/THIRD-PARTY-NOTICES.txt',
    '先读我.txt':'docs/先读我.txt',
    '学生用/码力群岛-自用版.html':'dist/index.html',
    '学生用/学生练习.pdf':'output/pdf/学生练习.pdf',
    '教师用/教师备课本.html':'dist/教师备课本.html',
    '教师用/教师教案.pdf':'output/pdf/教师教案.pdf',
    '教师用/答案讲评.pdf':'output/pdf/答案讲评.pdf',
    '教师用/课程对照表.md':'docs/课程对照表.md',
}
out = root/'码力群岛-自用版.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as bundle:
    for name,source in items.items():
        bundle.write(root/source,'码力群岛-自用版/'+name)
with zipfile.ZipFile(out) as bundle:
    assert bundle.testzip() is None
    for name,source in items.items():
        assert sha256(bundle.read('码力群岛-自用版/'+name)).digest()==sha256((root/source).read_bytes()).digest()
print(out.name,len(items),'files',round(out.stat().st_size/1024/1024,1),'MiB','verified')
