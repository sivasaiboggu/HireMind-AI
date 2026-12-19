"""Check the resume worksheet against a running, no-key HireMind build.
Usage: python scripts/check-resume-proof.py http://localhost:4173 --browser /path/to/chrome
Requires Playwright for Python; --shots optionally saves image evidence.
"""
import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def pdf_document(line):
    stream = f"BT /F1 10 Tf 12 700 Td ({line}) Tj ET".encode("ascii")
    data = bytearray(b"%PDF-1.4\n")
    offsets = []
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 3000 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"\nendstream",
    ]
    for i, value in enumerate(objects, 1):
        offsets.append(len(data))
        data.extend(f"{i} 0 obj\n".encode() + value + b"\nendobj\n")
    pos = len(data)
    data.extend(b"xref\n0 6\n0000000000 65535 f \n")
    for offset in offsets:
        data.extend(f"{offset:010} 00000 n \n".encode())
    data.extend(f"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{pos}\n%%EOF".encode())
    return bytes(data)


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument('url')
    arg.add_argument('--browser')
    arg.add_argument('--shots', type=Path)
    args = arg.parse_args()
    if args.shots:
        args.shots.mkdir(exist_ok=True, parents=True)
    origin = urlsplit(args.url).netloc
    if urlsplit(args.url).hostname not in {'127.0.0.1', 'localhost', '::1'}:
        arg.error('Use a local no-key build, not production.')
    errors, external, bad_responses = [], [], []
    sample = "Education Computer Science Experience Built accessible web tools with React Python and TypeScript for four teams and reduced processing time by thirty percent."
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=args.browser, args=['--disable-dev-shm-usage'])
        for width in [360, 390, 430, 768, 1024, 1440, 1920]:
            ctx = b.new_context(viewport={'width': width, 'height': 900},
                               reduced_motion='reduce' if width in {390, 1024} else 'no-preference')
            def local_only(route):
                if route.request.url.startswith(('http:', 'https:')) and urlsplit(route.request.url).netloc != origin:
                    external.append(route.request.url)
                    route.abort()
                else:
                    route.continue_()
            ctx.route('**/*', local_only)
            page = ctx.new_page()
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
            page.on('response', lambda response: bad_responses.append(response.url) if response.status >= 400 else None)
            page.goto(args.url.rstrip('/') + '/#/resume')
            title = page.get_by_role('heading', name='Resume review')
            expect(title).to_be_visible()
            page.evaluate('document.fonts.ready')
            submit = page.get_by_role('button', name='Review resume', exact=True)
            role = page.get_by_label('Target role', exact=True)
            text = page.get_by_label('Resume text', exact=True)
            submit.click()
            expect(role).to_be_focused()
            expect(page.get_by_role('alert').filter(has_text='Enter the target role.')).to_be_visible()
            role.fill('Product engineer')
            submit.click()
            expect(text).to_be_focused()
            text.fill(' '.join(['work'] * 19))
            expect(page.locator('.proof-status')).to_have_text('Resume needs 20 words')
            submit.click()
            expect(page.get_by_role('alert').filter(has_text='at least 20 words')).to_be_visible()
            text.fill(' '.join(['work'] * 20))
            expect(page.locator('.proof-status')).to_have_text('Ready to review')
            if width == 390:
                assert page.locator('.proof-status svg path').evaluate("(el) => getComputedStyle(el).animationName") == 'none'
            # Repeated transitions must still use the current value.
            text.fill('short');text.fill(sample)
            expect(page.locator('.proof-status')).to_have_text('Ready to review')
            more = page.locator('.resume-job-description summary')
            more.focus();more.press('Enter')
            page.get_by_label('Job description', exact=True).fill('Frontend engineer with React and Python.')
            expect(page.locator('.proof-margin')).to_contain_text('Your job description')
            if width == 1440:
                upload = page.locator('input[type=file]')
                upload.set_input_files(dict(name='incorrect.txt',mimeType='text/plain',buffer=b'not a PDF'))
                expect(page.get_by_role('alert').filter(has_text='Choose a PDF')).to_be_visible()
                upload.set_input_files(dict(name='candidate.pdf',mimeType='application/pdf',buffer=pdf_document(sample)))
                expect(page.get_by_role('button', name='candidate.pdf Replace PDF')).to_be_visible(timeout=15000)
                expect(text).to_have_value(sample+'\n')
            for phase in ['worksheet', 'report']:
                if phase == 'report':
                    submit.focus();submit.press('Enter')
                    expect(page.get_by_role('heading',name='Resume results')).to_be_focused(timeout=15000)
                    expect(page.get_by_text('Local resume check.',exact=True)).to_be_visible()
                    expect(page.get_by_role('meter',name='Resume score')).to_have_count(1)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, phase, 'overflow')
                if args.shots and width in {390, 1440}:
                    page.evaluate('window.scrollTo(0,0)')
                    page.screenshot(path=str(args.shots / f'{phase}-{width}.png'), animations='disabled')
            if width == 390:
                with page.expect_download() as result:
                    page.get_by_role('button',name='Download report').click()
                assert 'Method: local check in your browser' in Path(result.value.path()).read_text()
            page.get_by_role('button',name='Review another resume').click()
            expect(page.get_by_role('heading', name='Resume review')).to_be_visible()
            expect(page.locator('.proof-status')).to_have_text('Role and resume required')
            expect(page.get_by_label('Target role',exact=True)).to_be_focused()
            print(f'{width}px: input validation, 19/20 threshold, rapid changes, keyboard submission, local report, reset; no overflow.',flush=True)
            ctx.close()
        b.close()
    assert not errors, errors
    assert not external, external
    assert not bad_responses, bad_responses
    print('No external request, failed HTTP response, console error or uncaught page error.')


if __name__ == '__main__':
    main()
