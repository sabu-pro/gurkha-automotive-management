"""Inspect synthetic PDFs. Requires PyMuPDF; no real customer records are used."""
from pathlib import Path
import pymupdf

root = Path('output/pdf')
for name in ['sample-job-card', 'sample-pending-job-card', 'sample-long-job-card']:
    doc = pymupdf.open(root / f'{name}.pdf')
    if 'long' not in name:
        assert len(doc) == 1, f'{name}: normal records should fit one A4 page'
    else:
        assert len(doc) > 1
        assert 'Inspection 90:' in ''.join(page.get_text() for page in doc)
        assert 'Request 35:' in ''.join(page.get_text() for page in doc)
    for index, page in enumerate(doc):
        assert abs(page.rect.width - 595.28) < 1 and abs(page.rect.height - 841.89) < 1
        assert f'Page {index + 1} of {len(doc)}' in page.get_text()
        assert 'GURKHA' in page.get_text()
        logos = [image for image in page.get_image_info() if image['width'] == 522 and image['height'] == 137]
        assert logos, (name, index, 'Original sidebar logo must be embedded on every page')
        assert logos[0]['bbox'][0] < 40 and logos[0]['bbox'][1] < 80
        for x0, y0, x1, y1, *_ in page.get_text('blocks'):
            assert x0 >= 20 and y0 >= 15 and x1 <= 576 and y1 <= 832, (name, index, 'clipped text')
        page.get_pixmap(matrix=pymupdf.Matrix(1.2, 1.2)).save(root / f'{name}-{index + 1}.png')
    assert 'reminder_consent' not in ''.join(page.get_text() for page in doc)
    print(f'{name}: {len(doc)} A4 page(s), page numbers and bounds passed')
