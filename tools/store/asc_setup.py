"""Fills Scribbit's App Store Connect record through the API, idempotently, from the files in store/:
texts per locale (store/metadata/<locale>/), URLs, categories, content rights, copyright, version
string, age rating (Made for Kids 6 to 8), review notes (store/REVIEW_NOTES_ASC.txt), price (free),
availability, screenshots (store/screenshots/<locale>/{iphone69,ipad13}/) and the build.
Never submits anything for review. App Privacy and the Asset Library images have no API: browser.
Usage: python3 tools/store/asc_setup.py [texts|rating|price|screenshots|build <number>|all]
Needs PyJWT and certifi; the key is read from ~/.appstoreconnect/private_keys/.
"""
import hashlib
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request

import certifi
import jwt

APP = '6840186776'
KEY_ID = 'V5XL466HW3'
ISSUER = '830ae090-9c81-49c7-8197-fa862053de2e'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = 'https://api.appstoreconnect.apple.com'
# ASC locale -> store/metadata and store/screenshots folders (en-GB, en-AU, en-CA reuse en-US screenshots)
LOCALES = {'en-US': ('en-US', 'en-US'), 'en-GB': ('en-GB', 'en-US'), 'en-AU': ('en-AU', 'en-US'),
           'en-CA': ('en-CA', 'en-US'), 'de-DE': ('de-DE', 'de-DE'), 'ja': ('ja-JP', 'ja-JP')}
URLS = {'supportUrl': 'https://flyme.click/scribbit/support/', 'marketingUrl': 'https://flyme.click/scribbit/'}
PRIVACY_URL = 'https://flyme.click/scribbit/privacy/'
CONTACT = {'contactFirstName': 'Manuel', 'contactLastName': 'Ohanjanians',
           'contactEmail': 'manuel.ohan@gmail.com', 'contactPhone': '+447539928765'}
SHOT_SETS = {'APP_IPHONE_67': 'iphone69', 'APP_IPAD_PRO_3GEN_129': 'ipad13'}

_key = open(os.path.expanduser(f'~/.appstoreconnect/private_keys/AuthKey_{KEY_ID}.p8')).read()
_ctx = ssl.create_default_context(cafile=certifi.where())


def token():
    now = int(time.time())
    return jwt.encode({'iss': ISSUER, 'iat': now, 'exp': now + 1100, 'aud': 'appstoreconnect-v1'}, _key,
                      algorithm='ES256', headers={'kid': KEY_ID})


def call(method, path, body=None, raw=None, url=None, headers=None):
    h = headers if headers is not None else {'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'}
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url or BASE + path, data=data, method=method, headers=h)
    try:
        r = urllib.request.urlopen(req, context=_ctx)
        t = r.read()
        return r.status, (json.loads(t) if t[:1] in (b'{', b'[') else {})
    except urllib.error.HTTPError as e:
        t = e.read()
        try:
            return e.code, json.loads(t)
        except ValueError:
            return e.code, {'raw': t.decode()[:300]}


def ok(s, d, what):
    if s >= 300:
        raise SystemExit(f'{what}: {s} {json.dumps(d)[:700]}')
    return d


def meta(folder, name):
    with open(os.path.join(ROOT, 'store', 'metadata', folder, f'{name}.txt')) as f:
        return f.read().strip()


def version():
    s, d = call('GET', f'/v1/apps/{APP}/appStoreVersions?filter%5BappStoreState%5D=PREPARE_FOR_SUBMISSION,READY_FOR_REVIEW,DEVELOPER_REJECTED,REJECTED')
    return ok(s, d, 'versions')['data'][0]


def texts():
    ok(*call('PATCH', f'/v1/apps/{APP}', {'data': {'type': 'apps', 'id': APP, 'attributes': {
        'contentRightsDeclaration': 'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}}), 'content rights')
    s, d = call('GET', f'/v1/apps/{APP}/appInfos?include=appInfoLocalizations')
    info = ok(s, d, 'appInfos')['data'][0]['id']
    have = {x['attributes']['locale']: x['id'] for x in d.get('included', []) if x['type'] == 'appInfoLocalizations'}
    ok(*call('PATCH', f'/v1/appInfos/{info}', {'data': {'type': 'appInfos', 'id': info, 'relationships': {
        'primaryCategory': {'data': {'type': 'appCategories', 'id': 'EDUCATION'}},
        'secondaryCategory': {'data': {'type': 'appCategories', 'id': 'ENTERTAINMENT'}}}}}), 'categories')
    v = version()
    vid = v['id']
    ok(*call('PATCH', f'/v1/appStoreVersions/{vid}', {'data': {'type': 'appStoreVersions', 'id': vid, 'attributes': {
        'versionString': '1.0.0', 'copyright': '2026 FlyMe Studio', 'releaseType': 'MANUAL'}}}), 'version')
    s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
    vlocs = {x['attributes']['locale']: x['id'] for x in ok(s, d, 'version locs')['data']}
    for loc, (folder, _) in LOCALES.items():
        name, subtitle = meta(folder, 'name'), meta(folder, 'subtitle')
        kw, promo, desc = meta(folder, 'keywords'), meta(folder, 'promotional_text'), meta(folder, 'description')
        assert len(name) <= 30 and len(subtitle) <= 30 and len(kw.encode()) <= 100 and len(promo) <= 170 and len(desc) <= 4000, loc
        assert '—' not in name + subtitle + kw + promo + desc, loc
        a = {'name': name, 'subtitle': subtitle, 'privacyPolicyUrl': PRIVACY_URL}
        if loc in have:
            ok(*call('PATCH', f'/v1/appInfoLocalizations/{have[loc]}', {'data': {'type': 'appInfoLocalizations', 'id': have[loc], 'attributes': a}}), f'info {loc}')
        else:
            ok(*call('POST', '/v1/appInfoLocalizations', {'data': {'type': 'appInfoLocalizations', 'attributes': {'locale': loc} | a,
                'relationships': {'appInfo': {'data': {'type': 'appInfos', 'id': info}}}}}), f'info {loc}')
        b = {'description': desc, 'keywords': kw, 'promotionalText': promo} | URLS
        # Adding a language to the app info also adds it to the version, so read the version's again.
        s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
        vlocs = {x['attributes']['locale']: x['id'] for x in ok(s, d, 'version locs')['data']}
        if loc in vlocs:
            ok(*call('PATCH', f'/v1/appStoreVersionLocalizations/{vlocs[loc]}', {'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc], 'attributes': b}}), f'version {loc}')
        else:
            ok(*call('POST', '/v1/appStoreVersionLocalizations', {'data': {'type': 'appStoreVersionLocalizations', 'attributes': {'locale': loc} | b,
                'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}}), f'version {loc}')
        print('texts', loc)
    with open(os.path.join(ROOT, 'store', 'REVIEW_NOTES_ASC.txt')) as f:
        notes = f.read().strip()
    assert len(notes) <= 4000, len(notes)
    a = CONTACT | {'notes': notes, 'demoAccountRequired': False}
    s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreReviewDetail')
    if s == 200 and d.get('data'):
        rid = d['data']['id']
        ok(*call('PATCH', f'/v1/appStoreReviewDetails/{rid}', {'data': {'type': 'appStoreReviewDetails', 'id': rid, 'attributes': a}}), 'review')
    else:
        ok(*call('POST', '/v1/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': a,
            'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': vid}}}}}), 'review')
    print('categories, content rights, version 1.0.0, copyright, review notes', len(notes), 'chars')


def rating():
    s, d = call('GET', f'/v1/apps/{APP}/appInfos')
    info = ok(s, d, 'appInfos')['data'][0]['id']
    none = 'NONE'
    a = {k: none for k in ('alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'gunsOrOtherWeapons',
                           'medicalOrTreatmentInformation', 'profanityOrCrudeHumor', 'sexualContentGraphicAndNudity',
                           'sexualContentOrNudity', 'horrorOrFearThemes', 'matureOrSuggestiveThemes',
                           'violenceCartoonOrFantasy', 'violenceRealisticProlongedGraphicOrSadistic', 'violenceRealistic')}
    a |= {k: False for k in ('advertising', 'gambling', 'lootBox', 'messagingAndChat', 'parentalControls', 'ageAssurance',
                             'unrestrictedWebAccess', 'userGeneratedContent', 'healthOrWellnessTopics', 'sharedLocation',
                             'socialMedia', 'datingAndRelationships')}
    a['kidsAgeBand'] = 'SIX_TO_EIGHT'
    s, d = call('PATCH', f'/v1/ageRatingDeclarations/{info}', {'data': {'type': 'ageRatingDeclarations', 'id': info, 'attributes': a}})
    ok(s, d, 'age rating')
    print('age rating: every item none, Made for Kids 6 to 8')


def price():
    s, d = call('GET', f'/v1/apps/{APP}/appPricePoints?filter%5Bterritory%5D=GBR&limit=200')
    free = next(x['id'] for x in ok(s, d, 'price points')['data'] if float(x['attributes']['customerPrice']) == 0)
    s, d = call('GET', f'/v1/appPriceSchedules/{APP}/manualPrices')
    if s != 200 or not d.get('data'):
        ok(*call('POST', '/v1/appPriceSchedules', {'data': {'type': 'appPriceSchedules', 'relationships': {
            'app': {'data': {'type': 'apps', 'id': APP}}, 'baseTerritory': {'data': {'type': 'territories', 'id': 'GBR'}},
            'manualPrices': {'data': [{'type': 'appPrices', 'id': '${free}'}]}}},
            'included': [{'type': 'appPrices', 'id': '${free}', 'attributes': {'startDate': None},
                          'relationships': {'appPricePoint': {'data': {'type': 'appPricePoints', 'id': free}}}}]}), 'price')
    s, d = call('GET', f'/v1/apps/{APP}/appAvailabilityV2')
    if s != 200 or not d.get('data'):
        s, d = call('GET', '/v1/territories?limit=200')
        every = [x['id'] for x in ok(s, d, 'territories')['data']]
        inc = [{'type': 'territoryAvailabilities', 'id': f'${{{t}}}', 'attributes': {'available': True},
                'relationships': {'territory': {'data': {'type': 'territories', 'id': t}}}} for t in every]
        ok(*call('POST', '/v2/appAvailabilities', {'data': {'type': 'appAvailabilities', 'attributes': {'availableInNewTerritories': True},
            'relationships': {'app': {'data': {'type': 'apps', 'id': APP}},
                              'territoryAvailabilities': {'data': [{'type': 'territoryAvailabilities', 'id': i['id']} for i in inc]}}},
            'included': inc}), 'availability')
    print('free (base UK), every territory')


def _upload(create_path, rel, path, kind):
    data = open(path, 'rb').read()
    s, d = call('POST', create_path, {'data': {'type': kind, 'attributes': {'fileName': os.path.basename(path), 'fileSize': len(data)}, 'relationships': rel}})
    d = ok(s, d, f'reserve {kind}')['data']
    for op in d['attributes']['uploadOperations']:
        hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
        ok(*call(op['method'], '', raw=data[op['offset']:op['offset'] + op['length']], url=op['url'], headers=hdr), 'chunk')
    body = {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}
    for attempt in range(5):  # Apple answers 500 at times
        st, dd = call('PATCH', f'/v1/{kind}/{d["id"]}', {'data': {'type': kind, 'id': d['id'], 'attributes': body}})
        if st < 500:
            break
        time.sleep(3 * (attempt + 1))
    ok(st, dd, f'commit {kind}')


def screenshots():
    vid = version()['id']
    s, d = call('GET', f'/v1/appStoreVersions/{vid}/appStoreVersionLocalizations')
    vlocs = {x['attributes']['locale']: x['id'] for x in ok(s, d, 'version locs')['data']}
    for loc, (_, shots) in LOCALES.items():
        s, d = call('GET', f'/v1/appStoreVersionLocalizations/{vlocs[loc]}/appScreenshotSets')
        sets = {x['attributes']['screenshotDisplayType']: x['id'] for x in ok(s, d, 'sets')['data']}
        for kind, dev in SHOT_SETS.items():
            folder = os.path.join(ROOT, 'store', 'screenshots', shots, dev)
            files = sorted(f for f in os.listdir(folder) if f.endswith('.png'))
            sid = sets.get(kind)
            if not sid:
                s, d = call('POST', '/v1/appScreenshotSets', {'data': {'type': 'appScreenshotSets', 'attributes': {'screenshotDisplayType': kind},
                    'relationships': {'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': vlocs[loc]}}}}})
                sid = ok(s, d, f'set {kind}')['data']['id']
            s, d = call('GET', f'/v1/appScreenshotSets/{sid}/appScreenshots')
            have = ok(s, d, 'shots')['data']
            sums = [hashlib.md5(open(os.path.join(folder, f), 'rb').read()).hexdigest() for f in files]
            if [x['attributes'].get('sourceFileChecksum') for x in have] == sums:
                print(loc, kind, 'up to date'); continue
            for x in have:  # replace the whole set so the order is right
                call('DELETE', f'/v1/appScreenshots/{x["id"]}')
            for f in files:
                _upload('/v1/appScreenshots', {'appScreenshotSet': {'data': {'type': 'appScreenshotSets', 'id': sid}}}, os.path.join(folder, f), 'appScreenshots')
            print(loc, kind, len(files), 'uploaded')


def build(number):
    s, d = call('GET', f'/v1/builds?filter%5Bapp%5D={APP}&filter%5Bversion%5D={number}&filter%5BprocessingState%5D=VALID')
    b = ok(s, d, 'build')['data']
    if not b:
        raise SystemExit(f'build {number} is not VALID yet')
    vid = version()['id']
    ok(*call('PATCH', f'/v1/appStoreVersions/{vid}/relationships/build', {'data': {'type': 'builds', 'id': b[0]['id']}}), 'attach build')
    print('build', number, 'attached to version 1.0.0')


if __name__ == '__main__':
    step = sys.argv[1] if len(sys.argv) > 1 else 'texts'
    for name, fn in (('texts', texts), ('rating', rating), ('price', price), ('screenshots', screenshots)):
        if step in (name, 'all'):
            fn()
    if step == 'build':
        build(sys.argv[2])
