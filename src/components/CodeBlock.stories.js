export default {
  title: 'Data Display/Code Block',
  id: 'components-code-block',
};

export const Command = () => `<pre class="isu-code-block" tabindex="0" role="region" aria-label="Örnek istek"><code>curl https://api.example.edu/projects \\
  -H "Authorization: Bearer &lt;token&gt;"</code></pre>`;

export const LongLine = () => `<div style="max-width: 24rem">
  <pre class="isu-code-block" tabindex="0" role="region" aria-label="Uzun satır"><code>{ "id": "PRJ-104", "title": "ERP geçişi", "owner": "Bilgi İşlem Daire Başkanlığı", "status": "active" }</code></pre>
</div>`;
