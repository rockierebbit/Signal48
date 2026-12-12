# SIGNAL 48 V18 — rekrutacja

Wersja oparta na pełnym V14: istniejące profile, zdjęcia, języki, YouTube, SoundCloud, booking pozostają (Press Pack tymczasowo usunięty). Nowa podstrona `/join` i serwerowy endpoint `/api/recruitment`. Projekt nie został opublikowany, a Google Apps Script nie został autoryzowany. Domyślnie formularz NIE przyjmuje danych, pokazuje tryb podglądu. Nie wpisuj rzeczywistych danych w podglądzie.

## 1. GitHub i Netlify

Utwórz prywatne repozytorium SIGNAL48 na https://github.com/new, jeżeli jeszcze go nie ma. Wgraj CAŁĄ zawartość głównego folderu projektu, nie sam folder `public`. Zobacz, czy `netlify.toml`, `package.json`, `public`, `netlify`, `tests` oraz `google-apps-script` są w katalogu głównym repozytorium. Nie dodawaj `.env` ani sekretów.

Jeżeli korzystasz z istniejącego repozytorium, sklonuj je i skopiuj pliki V18, przejrzyj `git status`, zatwierdź i wypchnij na właściwą gałąź; nie stosuj force push. Dla nowego pustego repozytorium, w terminalu w katalogu V18:

```sh
git init
git add .
git commit -m "SIGNAL 48 V18: recruitment"
git branch -M main
git remote add origin https://github.com/TWOJE_KONTO/SIGNAL48.git
git push -u origin main
```

Wybierz działający projekt Netlify (dotychczas `gleeful-creponne-fb9d5e`, jeśli nadal jest właściwym projektem). Nie twórz drugiego projektu bez potrzeby. W Project configuration → Developer settings / Continuous deployment → Repository połącz GitHub i wybierz repozytorium, gałąź `main` (lub faktyczną produkcyjną). Netlify odczyta `netlify.toml`: publish `public`, functions `netlify/functions`, build `node --test tests/*.test.mjs`. Jeżeli panel wymaga ręcznego ustawienia, użyj tych wartości. Zatwierdź i sprawdź udany deploy.

Nie używaj Netlify Drop do uruchomienia rekrutacji. Wgranie samej statycznej strony nie wdroży funkcji backendowej. Alternatywa dla Git: Netlify CLI z autoryzowanego komputera (po podłączeniu do właściwego istniejącego projektu), `npx netlify-cli deploy --build --prod`. Git jest rekomendowany, ponieważ kolejne commity wywołują wdrożenia automatycznie.

## 2. Google Apps Script — prywatny arkusz

1. Zaloguj się na konto Google, które ma być właścicielem bazy. Otwórz https://script.google.com/ i utwórz nowy projekt, np. SIGNAL 48 Recruitment. Ustaw strefę Europe/Warsaw w ustawieniach projektu.
2. W pliku `Code.gs` zastąp przykładowy kod całym tekstem z `google-apps-script/Code.gs`. Zapisz projekt.
3. W edytorze wybierz funkcję `setupRecruitment` i kliknij Run / Uruchom. Zatwierdź dostęp do arkuszy, poczty i wyzwalaczy dla własnego projektu. Funkcja tworzy w Twoim **Mój dysk** prywatny arkusz `SIGNAL 48 – Recruitment Database` (zakładka Applications), konfiguruje 51 kolumn, filtry, listy statusów i ocen, kolory oraz dzienny trigger około 09:00 czasu polskiego. W dzienniku wykonania pojawi się dokładny link do arkusza. Kolejne uruchomienia używają tego samego ID i nie kasują danych. Nie przenoś arkusza do folderu ze współdzieleniem przez link.
4. W Ustawienia projektu → Właściwości skryptu (`Script properties`) znajdziesz wygenerowaną `JOIN_SHARED_SECRET` (64 znaki) i `SHEET_ID`. Nie przesyłaj ich na grupę, nie umieszczaj w GitHub. Dodaj `BOARD_EMAILS` z adresami wyłącznie upoważnionych osób, oddzielonymi przecinkiem. `ENABLE_ACK=true` włącza e-mail do kandydata, `false` go wyłącza. `PRIVACY_VERSION` domyślnie `2026-12-v1` – zmień przy zatwierdzeniu nowej treści klauzuli. W arkuszu w Udostępnij dodaj indywidualnie wyłącznie osoby upoważnione (dostęp ogólny: Ograniczony). Nie używaj folderu KOLEKTYW, jeśli każdy posiada do niego dostęp. E-maile podsumowań nie nadają dostępu do pliku.
5. W edytorze wybierz `testWrite`, uruchom i sprawdź log `PASS` oraz wiersz `TEST SIGNAL48` w arkuszu. Test używa syntetycznych danych i nie wysyła maila. Usuń ten wiersz przed uruchomieniem naboru.
6. Deploy → New deployment → Web app. Execute as: Me (właściciel skryptu). Who has access: Anyone (dostęp anonimowy do endpointu, NIE do arkusza). Zapisz URL zakończony `/exec`. Nie używaj `/dev`. Skrypt odrzuca każde żądanie bez współdzielonego sekretu; sekret otrzymuje wyłącznie serwer Netlify. Jeśli Google Workspace nie pozwala na anonimowe wdrożenia, potrzebne jest konto dopuszczające ten typ web app albo inna integracja backendowa.
7. Po zmianie kodu Apps Script edytuj istniejące wdrożenie (Manage deployments → Edit → New version), aby URL nie zmieniał się. Nie wysyłaj kandydatom URL skryptu; ich linkiem jest `/join`.

## 3. Zmienne środowiskowe Netlify

Project configuration → Environment variables. Ustaw dla właściwego projektu, w kontekście Production i z zakresem Functions (jeśli wybór zakresu jest dostępny):

| Klucz | Wartość |
|---|---|
| `JOIN_SCRIPT_URL` | URL `/exec` z Apps Script |
| `JOIN_SHARED_SECRET` | identyczny sekret z Script properties |
| `JOIN_PRIVACY_VERSION` | identyczna wartość jak `PRIVACY_VERSION` w skrypcie |
| `JOIN_PRIVACY_PL` | pełna zatwierdzona informacja o przetwarzaniu danych po polsku (tekst, nie URL) |
| `JOIN_PRIVACY_EN` | pełna zatwierdzona wersja angielska |
| `JOIN_ENABLED` | `false` do czasu zatwierdzenia prywatności i testów; `true` po gotowości |

Sekrety nie mogą trafić do GitHub, `public`, formularza ani do grupy. Ponownie wdróż po zmianach zmiennych. Sprawdź GET `https://TWOJA-STRONA.netlify.app/api/recruitment`: ma zwrócić `enabled`, `privacy`, `version`, bez sekretu lub URL skryptu. Na etapie podglądu `enabled:false`. Po zakończeniu konfiguracji `enabled:true`.

## 4. Informacja RODO — uzupełnić i zatwierdzić przed uruchomieniem

Nie zakładamy, że SIGNAL 48 ma osobowość prawną albo że konkretna osoba jest administratorem. Ustal rzeczywistego administratora/administratorów, zasady odpowiedzialności, kto ma dostęp do danych i okres retencji. Zatwierdź informacje zgodnie z art. 13 RODO. Poniżej lista do przygotowania pełnych treści PL/EN — to nie jest gotowa klauzula prawna:

- Tożsamość/nazwa i dane kontaktowe administratora; adres kontaktu w sprawie danych; IOD i przedstawiciel, jeśli dotyczy.
- Cel: rozpatrywanie zgłoszeń do kolektywu, kontakt z kandydatami oraz bezpieczeństwo formularza; ustal właściwą podstawę prawną każdego celu (w tym uzasadniony interes, jeżeli stosowany), zakres i zasady dalszego przechowywania w rezerwie.
- Odbiorcy/kategorie odbiorców: upoważnione osoby, hosting i usługi Google, ewentualni dalsi dostawcy; zweryfikuj role podmiotów, umowy i zasady transferów poza EOG oraz zabezpieczenia i sposób uzyskania ich kopii, jeśli dotyczy.
- Okres przechowywania lub kryteria jego ustalenia, osobno dla zgłoszeń odrzuconych, rezerwowych i zaakceptowanych. Zaplanuj regularne usuwanie danych zgodnie z przyjętym okresem (w tej wersji nie ma automatycznego kasowania bez ustalonej polityki).
- Prawa osoby: dostęp, sprostowanie, usunięcie, ograniczenie, przenoszenie i sprzeciw w zakresie wynikającym z podstawy, cofnięcie zgody jeśli jest podstawą, prawo skargi do UODO; sposób realizacji praw. Informacja o braku automatycznego podejmowania decyzji o przyjęciu.
- Dobrowolność danych, wskazanie pól wymaganych do rozpatrzenia zgłoszenia i konsekwencje niepodania. Telefon / WhatsApp oraz Instagram są wymagane. Pozostałe dodatkowe linki są opcjonalne. SoundCloud nie jest wymagany przy rolach wyłącznie organizacyjnych. Techniczne ograniczenia spamu używają krótkotrwałych skrótów IP/e-mail; nie zapisujemy surowego IP w arkuszu. UTM i źródło referrera służą ocenie źródeł naboru. Kandydat potwierdza zapoznanie się z klauzulą, nie udziela blankietowej zgody marketingowej.

Wypełnij obie wersje tekstu bez placeholderów typu [UZUPEŁNIJ] i ustaw powyższe zmienne. System blokuje wysyłkę bez dwóch odpowiednio skonfigurowanych tekstów, wersji i sekretu. Sama walidacja techniczna nie potwierdza zgodności treści prawnej. Nie dodano checkboxa marketingowego ani automatycznego przyjmowania do WhatsApp.

## 5. Test końcowy (właściciel)

Po autoryzacji i zatwierdzeniu klauzuli, włącz `JOIN_ENABLED=true` i wykonaj ponowny deploy. Otwórz `/join?utm_source=test&utm_medium=manual&utm_campaign=recruitment_test`, użyj własnego kontrolowanego e-maila i fikcyjnego nazwiska TEST, wybierz wyłącznie Organizator wydarzeń (nie powinien wymagać SoundCloud). Prześlij, sprawdź numer S48, jeden nowy wiersz ze statusem NEW, UTM, e-mail potwierdzający (jeśli włączony i limit pozwala). Następnie przetestuj ścieżkę DJ: bez SoundCloud formularz nie przejdzie dalej; po dodaniu SoundCloud przejdzie. Sprawdź PL/EN i ekran telefonu. W Apps Script możesz uruchomić `dailyDigest` ręcznie po teście, jeśli adresy zarządu są już zatwierdzone; wtedy wyśle podsumowanie i przesunie czas ostatniej wysyłki. Usuń testowe wiersze po weryfikacji. Jeśli test nie przejdzie, ustaw `JOIN_ENABLED=false` i ponownie wdróż. Nie reklamuj `/join` przed udanym testem.

## 6. Obsługa i bezpieczeństwo

- 51 kolumn, w tym 10 statusów, oceny 1–5, osoba odpowiedzialna, notatki zarządu, daty, UTM, wersja klauzuli i techniczny identyfikator zapobiegający duplikatom. Początkowo oceny, opiekun i notatki pozostają puste; decyzje podejmują ludzie.
- Walidacja frontend/backend; tylko URL http/https, limity długości, bez załączników. Ochrona przed wstrzyknięciem formuły do arkusza. Pola-pułapki, minimalny czas wypełnienia, kontrola pochodzenia i limity pod blokadą Apps Script: 3 zaakceptowane zgłoszenia na adres e-mail na dobę, 8 na IP na godzinę zegarową, 60 łącznie na dobę (parametry świadomie konserwatywne; wspólne IP może blokować prawidłowych użytkowników). Klucze limitów są skrótami, nie surowymi IP. Liczniki czyszczą się przy kolejnym żądaniu w nowym okresie; bez dodatkowego CAPTCHA. W razie ataku należy ograniczyć ruch na Netlify lub dodać np. Turnstile. Nie gwarantujemy ochrony przed DDoS ani nieograniczonego ruchu.
- Potwierdzenie strony wyłącznie po zapisaniu wiersza lub potwierdzeniu istniejącego identyfikatora przy ponowieniu. W przypadku utraty odpowiedzi ponowienie z tej samej otwartej strony zachowa ID. Ponowne otwarcie formularza może utworzyć kolejne zgłoszenie; ręczna weryfikacja nadal potrzebna.
- Kandydat otrzymuje potwierdzenie tylko jeśli MailApp jest włączony i ma limit. Błąd poczty nie usuwa zapisanego zgłoszenia. Zbiorcze powiadomienie około 09:00 czasu polskiego, tylko gdy są nowe zgłoszenia, zawiera ID i statusy oraz link do prywatnego arkusza, bez adresów kandydatów. Nie jest wysyłane, dopóki nie ustawiono BOARD_EMAILS. Dokładna godzina wyzwalacza zależy od Google.
- Koszt: brak płatnego CRM; Netlify i Apps Script podlegają własnym limitom/warunkom planów. Nie gwarantujemy bezpłatności po ich przekroczeniu. Regularnie monitoruj limity i stan wykonania triggerów.
- Zachowano `noindex` z V14 na etapie roboczym. Po akceptacji można zmienić robots.txt i meta robots, jeśli chcecie indeksowania. Link społecznościowy `/join` działa również bez indeksowania.

## Testy wykonane lokalnie

`npm test` / `node --test tests/*.test.mjs`: 10 testów przeszło, w tym realny kod `doPost` z podstawionymi usługami Google (zapis wiersza w pamięci, deduplikacja, status, UTM, e-mail, podsumowanie, odmowa z błędnym sekretem, limity). W Chromium testowano komponent formularza na 1366×1000 i 390×844, wstrzykując rzeczywisty HTML/CSS/JS i testową odpowiedź API; przejścia, tłumaczenia, role, walidacja, błąd i ponowienie działały. Bezpośrednia nawigacja sieciowa w Chromium została zablokowana przez środowisko. Nie przeprowadzono realnego zapisu na koncie Google, wysyłki poczty ani wdrożenia Netlify; powyższy test końcowy jest obowiązkowy.

## Oficjalne instrukcje

- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/environment-variables/
- https://docs.netlify.com/build/functions/get-started/
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/guides/triggers/installable
- https://developers.google.com/apps-script/guides/services/quotas
- https://eur-lex.europa.eu/eli/reg/2016/679/oj

## Aktualizacja V15/V16 → V18
Przed wdrożeniem ustaw `JOIN_ENABLED=false`. Zastąp kod Apps Script i uruchom `setupRecruitment` ponownie: do istniejących 41 kolumn dopisze 10 nowych bez przesuwania lub usuwania danych. W Apps Script opublikuj nową wersję istniejącego wdrożenia (Manage deployments → Edit → New version), następnie wdróż stronę V18 i zweryfikuj konfigurację. Zaktualizuj i zatwierdź klauzulę prywatności w obu językach oraz jej wersję. Udostępnij arkusz wyłącznie konkretnemu zweryfikowanemu kontu Marcina, nie przez publiczny link. Wymagany jest Instagram również dla organizatorów; pseudonim może być „Nie dotyczy”, gatunki oznaczają preferencje muzyczne, a doświadczenie/sprzęt/kontakty można opisać „Nie posiadam”. Nie wpisuj prywatnych danych osób trzecich.

V18: pole „Link do najlepszego seta” usunięto z formularza i walidacji. SoundCloud jest wymagany tylko dla artystów. Kolumna 19 (Best DJ set) pozostaje ukryta dla kompatybilności z wcześniejszymi danymi i nie otrzymuje nowych wartości.

V18: formularz na stronie głównej bezpośrednio pod filmem, przed rosterem; /join pozostaje dostępne. Press Pack tymczasowo usunięty.


## Aktualizacja V19 — dobrowolny newsletter e-mail

Nie twórz nowego skryptu ani arkusza. Zostaw `JOIN_ENABLED=false`. Zastąp kod w istniejącym projekcie Apps Script wersją V19 i uruchom `setupRecruitment`: dopisze 5 kolumn AZ:BD do istniejących 51, bez przenoszenia danych. Ustaw `PRIVACY_VERSION=2026-12-v2` w Script properties i `JOIN_PRIVACY_VERSION=2026-12-v2` w Netlify; zatwierdź i uzupełnij obie klauzule RODO o odrębny cel marketingu e-mailowego, podstawę zgody, okres retencji oraz wycofanie zgody. W Apps Script wybierz Wdróż → Zarządzaj wdrożeniami → Edytuj → Nowa wersja → Wdróż. URL `/exec` i sekret nie powinny się zmienić.

Przed otwarciem formularza wykonaj test zarówno z odznaczoną, jak i zaznaczoną opcjonalną zgodą. Do komunikacji marketingowej kwalifikują się wyłącznie rekordy z `Marketing email consent=YES` i pustym `Marketing withdrawn at`. Przy rezygnacji wpisz datę wycofania we wszystkich aktywnych rekordach tego adresu i usuń go z aktywnych list wysyłkowych; każda wiadomość marketingowa musi umożliwiać łatwą rezygnację. Nie wysyłaj newslettera na podstawie samego zgłoszenia. Przed usuwaniem dokumentacji rekrutacji rozdziel niezbędny minimalny rejestr zgód newsletterowych od pełnych danych kandydatów zgodnie z przyjętą polityką retencji. Ta wersja rejestruje zgody, ale nie prowadzi samodzielnie kampanii ani nie ma automatycznego wypisu.


## V21 – poprawka limitu 4 KB AWS Lambda

Klauzule PL/EN w wersji 2026-12-v2 znajdują się w `netlify/privacy.mjs`, a nie w zmiennych środowiskowych. Usuń całkowicie `JOIN_PRIVACY_PL` i `JOIN_PRIVACY_EN` z Netlify; ich dalsza obecność może blokować deploy nawet gdy kod ich nie odczytuje. Pozostaw `JOIN_SCRIPT_URL`, `JOIN_SHARED_SECRET`, `JOIN_PRIVACY_VERSION=2026-12-v2` oraz `JOIN_ENABLED=false` do zakończenia konfiguracji. Wersja klauzuli w kodzie musi być identyczna z wersją Netlify i Apps Script. Zmiana treści wymaga aktualizacji pliku i wersji. Ta poprawka nie wymaga ponownego wklejania kodu Apps Script. Przed publicznym naborem sprawdź dostawców danych, działającą pocztę i przeprowadź testy obu wariantów zgody marketingowej.
