# SIGNAL 48 V18

Site + recruitment system. Start with **URUCHOMIENIE_PL.md** (setup instructions).

- `public/`: public static files, `/join`.
- `netlify/functions/recruitment.mjs`: server-only proxy.
- `google-apps-script/Code.gs`: Google Sheets setup, submission processing, daily digest.
- `tests/`: local tests run automatically at build.

Do not deploy credentials. `JOIN_ENABLED` is off by default. Complete Google and privacy setup before accepting candidates.

V18: pole „Link do najlepszego seta” usunięto z formularza i walidacji. SoundCloud jest wymagany tylko dla artystów. Kolumna 19 (Best DJ set) pozostaje ukryta dla kompatybilności z wcześniejszymi danymi i nie otrzymuje nowych wartości.

V18: formularz na stronie głównej bezpośrednio pod filmem, przed rosterem; /join pozostaje dostępne. Press Pack tymczasowo usunięty.
