"""Uploads the product page header and search results images (store/listing/<locale>/) to Scribbit's
App Asset Library and places them on version 1.0.0, per language, through the App Store Connect API
(https://developer.apple.com/documentation/appstoreconnectapi/app-asset-library).
Identical files are uploaded once and reused. Never submits anything for review.
Usage: python3 tools/store/asc_assets.py
"""
import hashlib
import os
import sys
import time

sys.path.insert(0, os.path.dirname(__file__))
from asc_setup import APP, ROOT, call, ok, version  # noqa: E402

LISTING = {'en-US': 'en-US', 'en-GB': 'en-GB', 'en-AU': 'en-AU', 'en-CA': 'en-CA', 'de-DE': 'de-DE', 'ja': 'ja-JP'}
KINDS = {'PRODUCT_PAGE_HEADER_ASSET': 'header.png', 'APP_STORE_SEARCH_RESULTS_ASSET': 'search-results.png'}


def upload(library, path, name):
    data = open(path, 'rb').read()
    s, d = call('POST', '/v1/appAssetLibraryImages', {'data': {'type': 'appAssetLibraryImages', 'attributes': {
        'fileName': os.path.basename(path), 'fileSize': len(data), 'category': 'CREATIVE_ASSETS', 'referenceName': name},
        'relationships': {'assetLibrary': {'data': {'type': 'appAssetLibraries', 'id': library}}}}})
    img = ok(s, d, f'reserve {name}')['data']
    for op in img['attributes']['uploadOperations']:
        hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
        ok(*call(op['method'], '', raw=data[op['offset']:op['offset'] + op['length']], url=op['url'], headers=hdr), 'part')
    ok(*call('PATCH', f"/v1/appAssetLibraryImages/{img['id']}", {'data': {'type': 'appAssetLibraryImages', 'id': img['id'],
        'attributes': {'uploaded': True}}}), f'commit {name}')
    for _ in range(60):  # processing is asynchronous
        s, d = call('GET', f"/v1/appAssetLibraryImages/{img['id']}")
        st = ok(s, d, 'state')['data']['attributes']['state']
        if st != 'UPLOAD_COMPLETE' and st != 'AWAITING_UPLOAD':
            break
        time.sleep(5)
    if st == 'FAILED':
        raise SystemExit(f"{name} failed: {d['data']['attributes'].get('stateDetails')}")
    print(name, st)
    return img['id']


def main():
    s, d = call('GET', f'/v1/apps/{APP}/assetLibrary')
    library = ok(s, d, 'library')['data']['id']
    vid = version()['id']
    s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
    vlocs = {x['attributes']['locale']: x['id'] for x in ok(s, d, 'locs')['data']}
    uploaded = {}
    for loc, folder in LISTING.items():
        for ptype, fname in KINDS.items():
            path = os.path.join(ROOT, 'store', 'listing', folder, fname)
            key = hashlib.md5(open(path, 'rb').read()).hexdigest()
            if key not in uploaded:
                uploaded[key] = upload(library, path, f'Scribbit {fname[:-4]} {folder}')
            s, d = call('POST', '/v1/appAssetLibraryPlacements', {'data': {'type': 'appAssetLibraryPlacements',
                'attributes': {'placementType': ptype, 'placementGroup': 'DEFAULT_PROFILE'},
                'relationships': {'image': {'data': {'type': 'appAssetLibraryImages', 'id': uploaded[key]}},
                                  'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc]}}}}})
            if s >= 300:
                print(loc, ptype, 'not placed:', s, str(d)[:300])
            else:
                print(loc, ptype, d['data']['attributes']['state'])


if __name__ == '__main__':
    main()
