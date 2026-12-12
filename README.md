# SIGNAL 48 V18

Site + recruitment system. Start with **URUCHOMIENIE_PL.md** (setup instructions).

- `public/`: public static files, `/join`.
- `netlify/functions/recruitment.mjs`: server-only proxy.
- `google-apps-script/Code.gs`: Google Sheets setup, submission processing, daily digest.
- `tests/`: local tests run automatically at build.

Do not deploy credentials. `JOIN_ENABLED` is off by default. Complete Google and privacy setup before accepting candidates.

V18: pole „Link do najlepszego seta” usunięto z formularza i walidacji. SoundCloud jest wymagany tylko dla artystów. Kolumna 19 (Best DJ set) pozostaje ukryta dla kompatybilności z wcześniejszymi danymi i nie otrzymuje nowych wartości.

V18: formularz na stronie głównej bezpośrednio pod filmem, przed rosterem; /join pozostaje dostępne. Press Pack tymczasowo usunięty.

V19: dobrowolna zgoda marketingowa na e-mail, osobny zapis zgody/tekstu/daty/wersji i daty wycofania w Applications (kolumny AZ:BD). Przed uruchomieniem zaktualizuj istniejący Apps Script i uruchom setupRecruitment, następnie zaktualizuj istniejące wdrożenie Web app. Ustaw zgodną wersję klauzuli 2026-12-v2 w Netlify i Script properties. Wysyłaj marketing tylko do aktualnych, niewycofanych zgód; newsletter nie jest automatycznie wysyłany.


## V21 – poprawka limitu 4 KB AWS Lambda

Klauzule PL/EN w wersji 2026-12-v2 znajdują się w `netlify/privacy.mjs`, a nie w zmiennych środowiskowych. Usuń całkowicie `JOIN_PRIVACY_PL` i `JOIN_PRIVACY_EN` z Netlify; ich dalsza obecność może blokować deploy nawet gdy kod ich nie odczytuje. Pozostaw `JOIN_SCRIPT_URL`, `JOIN_SHARED_SECRET`, `JOIN_PRIVACY_VERSION=2026-12-v2` oraz `JOIN_ENABLED=false` do zakończenia konfiguracji. Wersja klauzuli w kodzie musi być identyczna z wersją Netlify i Apps Script. Zmiana treści wymaga aktualizacji pliku i wersji. Ta poprawka nie wymaga ponownego wklejania kodu Apps Script. Przed publicznym naborem sprawdź dostawców danych, działającą pocztę i przeprowadź testy obu wariantów zgody marketingowej.
