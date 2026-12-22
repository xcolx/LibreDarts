<script lang="ts">
  import BackLink from '../components/BackLink.svelte';
  import { t } from '../lib/i18n';
  import { PRIVACY_URL } from '../lib/links';
</script>

<article>
  <BackLink />
  <h1>{t.privacy.title}</h1>
  <h2>{t.privacy.dataTitle}</h2>
  <p>{t.privacy.data}</p>
  <h2>{t.privacy.hostedTitle}</h2>
  <p>{t.privacy.hosted} <a href={PRIVACY_URL}>{t.privacy.policy}</a></p>
  <h2>{t.privacy.otherTitle}</h2>
  <p>{t.privacy.other}</p>
</article>

<style>
  article {
    max-width: 62ch;
  }

  h2 {
    margin: 32px 0 8px;
  }

  p {
    text-wrap: pretty;
  }
</style>
