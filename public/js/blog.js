const allowedPosts = new Set(['memulai-rust', 'markdown-workflow']);
const slug = new URLSearchParams(location.search).get('post');
const content = document.querySelector('#article-content');
if (!allowedPosts.has(slug)) {
  content.textContent = 'Artikel tidak ditemukan.';
} else if (!window.marked) {
  content.textContent = 'Perender Markdown gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.';
} else {
  fetch(`/blog/posts/${slug}.md`)
    .then(response => { if (!response.ok) throw new Error('Artikel tidak ditemukan'); return response.text(); })
    .then(markdown => { content.innerHTML = marked.parse(markdown); })
    .catch(() => { content.textContent = 'Artikel gagal dimuat.'; });
}

