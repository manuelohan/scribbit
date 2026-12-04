"""Uploads the App Preview videos (store/preview/en-US-{iphone69,ipad13}.mp4) to Scribbit's App Asset
Library and places them on version 1.0.0 for the English locales (en-US, en-GB, en-AU, en-CA), through
the App Store Connect API (https://developer.apple.com/documentation/appstoreconnectapi/app-asset-library).
German and Japanese get no preview until they have their own captioned videos. Never submits anything.
Usage: python3 tools/store/asc_preview.py
"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(__file__))
from asc_setup import APP, ROOT, call, ok, version  # noqa: E402

VIDEOS = {  # file -> placement group (Apple's App Asset Library reference data)
    'en-US-iphone69.mp4': 'IPHONE_DYNAMIC_ISLAND_LARGE_PROFILE',
    'en-US-ipad13.mp4': 'IPAD_13_PROFILE',  # the group the iPad 13" screenshots use
}
LOCALES = ['en-US', 'en-GB', 'en-AU', 'en-CA']


def upload(library, path):
    data = open(path, 'rb').read()
    s, d = call('POST', '/v1/appAssetLibraryVideos', {'data': {'type': 'appAssetLibraryVideos', 'attributes': {
        'fileName': os.path.basename(path), 'fileSize': len(data), 'category': 'APP_SCREENSHOTS_AND_PREVIEWS',
        'referenceName': f'Scribbit preview {os.path.basename(path)[:-4]}'},
        'relationships': {'assetLibrary': {'data': {'type': 'appAssetLibraries', 'id': library}}}}})
    vid = ok(s, d, f'reserve {path}')['data']
    for op in vid['attributes']['uploadOperations']:
        hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
        for attempt in range(4):  # large parts: retry a dropped connection
            try:
                ok(*call(op['method'], '', raw=data[op['offset']:op['offset'] + op['length']], url=op['url'], headers=hdr), 'part')
                break
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(5)
    ok(*call('PATCH', f"/v1/appAssetLibraryVideos/{vid['id']}", {'data': {'type': 'appAssetLibraryVideos', 'id': vid['id'],
        'attributes': {'uploaded': True}}}), 'commit')
    st = 'UPLOAD_COMPLETE'
    for _ in range(120):  # video processing can take a while
        s, d = call('GET', f"/v1/appAssetLibraryVideos/{vid['id']}")
        st = ok(s, d, 'state')['data']['attributes']['state']
        if st not in ('UPLOAD_COMPLETE', 'AWAITING_UPLOAD'):
            break
        time.sleep(10)
    if st == 'FAILED':
        raise SystemExit(f"{path} failed: {d['data']['attributes'].get('stateDetails')}")
    print(os.path.basename(path), st)
    return vid['id']


def main():
    s, d = call('GET', f'/v1/apps/{APP}/assetLibrary')
    library = ok(s, d, 'library')['data']['id']
    vid = version()['id']
    s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
    vlocs = {x['attributes']['locale']: x['id'] for x in ok(s, d, 'locs')['data']}
    for fname, group in VIDEOS.items():
        video = upload(library, os.path.join(ROOT, 'store', 'preview', fname))
        for loc in LOCALES:
            s, d = call('POST', '/v1/appAssetLibraryPlacements', {'data': {'type': 'appAssetLibraryPlacements',
                'attributes': {'placementType': 'APP_PREVIEW', 'placementGroup': group},
                'relationships': {'video': {'data': {'type': 'appAssetLibraryVideos', 'id': video}},
                                  'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc]}}}}})
            print(loc, group, d['data']['attributes']['state'] if s < 300 else f'not placed: {s} {str(d)[:300]}')


if __name__ == '__main__':
    main()
