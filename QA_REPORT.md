# V5.5 quality assurance

## Checks
- Chromium responsive smoke tests at 1900, 1920, 1536, 1440, 1024, 768, 390 and 320 px widths. Verified unchanged hero geometry, gallery and index, search, filters, sorting, expansion, dark theme, reduced motion, intro, deep links and case-page navigation.
- Visually inspected the light desktop gallery at multiple vertical positions, mobile gallery, compact index, text-led cards and dark theme. Verified desktop curated mosaic widths and mobile/tablet expansion and filtered grid widths. No horizontal overflow in tested layouts.
- Static catalog validation, HTTP/JavaScript integration, JavaScript syntax checks and ZIP integrity checked.
- Hero and intro HTML, existing hero and base styles, original portrait assets, scroll motion engine, data, case pages, résumé, screenshots and original video preserved byte-for-byte.
- Version metadata updated consistently to 5.5.0.

## Before publishing
- Actual Windows laptop and Safari performance not tested. Test local preview before deploying.
- Maven unavailable in this environment: Java build and unit tests were not run. Only backend version metadata changed.
- Review login/demo information visible in provided TrialTrack and SkillBridge screenshots before making the portfolio public. Existing project media is preserved.
- Not deployed or published.
