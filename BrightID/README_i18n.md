# developer workflow

## Add new strings
1. Add new translation key(s) using the `t('<translation key>', '<default english value>')'` method. 
   
   **Important:** Don't use underscores ("_") in translation keys. They are reserved for defining plural 
   variant of keys. 
1. Execute `i18next`. This will scan all source files and add new keys to all configured locales
   (`locales/<locale>/translation.json`). It will also add the default english value you supplied to the `t()` function.

## Add a new language
1. Add new locale to the `locales` array in `i18next-parser.config.js`
1. Execute `i18next`. This will create any missing translation file in `locales/<locale>/translation.json`

## Manual translation
Just edit the according strings in `locales/<locale>/translation.js` and commit the file as usual.

# Integration with weblate
Weblate has direct integration with github. The Weblate project is available at https://hosted.weblate.org/projects/brightid/.

## Integrating updated translations
When translations are modified in weblate, a PR will be automatically created with the changes. 
Example: https://github.com/BrightID/BrightID/pull/678

### Check plural keys before merging
A Weblate PR must not rename plural keys. If its diff renames any, for example `key` / `key_plural` to `key_0` / `key_1` / `key_2`, the app shows those strings in English. Check every language in the diff.

The app runs i18next with `compatibilityJSON: 'v3'` (`src/i18n.ts`), which looks up a fixed set of plural keys for each language: `key` and `key_plural` for most languages, and `key_0`, `key_1`, … for some, such as Russian. Weblate follows the CLDR plural rules instead, and CLDR gives some languages more forms than i18next v3 does: Spanish and French have three (one, many, other). When someone edits one of those languages in Weblate, Weblate rewrites that language's plural keys to CLDR's forms. Project admins can't change Weblate's plural rules.

To fix a PR that renames them, as #1261 did for #1259:
1. Make a branch from the PR's head. In the renamed language's file, rename the keys back to the form `dev` has. For Spanish or French, `key_0` (one) becomes `key`, `key_2` (other) becomes `key_plural`, and `key_1` (many) is deleted.
2. Merge that branch into `dev` with a merge commit, not a squash. Weblate's commits then land on `dev` unchanged, and GitHub marks the Weblate PR as merged.
3. In Weblate, click "Update", as in the next section. Weblate's "Repository has changes" alert clears once it has pulled `dev`.

## Adding translation keys to weblate
Weblate scans the brightID repo for new strings. After adding new keys, go to https://hosted.weblate.org/projects/brightid/mobile-client/#repository.
Weblate should show the missing commits in the UI, so you just need to click "Update".

In future this can be automated by adding a github action as described in https://docs.weblate.org/en/latest/admin/continuous.html#update-vcs.
