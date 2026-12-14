const section = document.querySelector('#github-repositories');
if (section) {
  const username = 'aryawp0203';
  const status = section.querySelector('.github-status');
  const grid = section.querySelector('.github-grid');
  fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`)
    .then(response => {
      if (!response.ok) throw new Error(`GitHub API: ${response.status}`);
      return response.json();
    })
    .then(repositories => {
      if (!repositories.length) {
        status.textContent = 'Belum ada repositori publik untuk ditampilkan.';
        return;
      }
      status.textContent = `Repositori publik terbaru dari @${username}.`;
      repositories.forEach(repo => {
        const card = document.createElement('a');
        card.className = 'project-card project-link';
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noreferrer';
        const label = document.createElement('span');
        label.className = 'project-label';
        label.textContent = repo.language || 'REPOSITORY';
        const title = document.createElement('h2');
        title.textContent = repo.name;
        const description = document.createElement('p');
        description.textContent = repo.description || 'Repositori publik di GitHub.';
        const meta = document.createElement('span');
        meta.className = 'project-tech';
        meta.textContent = `★ ${repo.stargazers_count} · ${repo.forks_count} forks`;
        const link = document.createElement('span');
        link.className = 'project-more';
        link.textContent = 'Lihat di GitHub →';
        card.append(label, title, description, meta, link);
        grid.append(card);
      });
    })
    .catch(() => { status.textContent = 'Repositori belum dapat dimuat. Coba muat ulang halaman.'; });
}

