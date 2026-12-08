const searchInput = document.getElementById('subject-search');
const subjectCards = [...document.querySelectorAll('.subject-card')];
const searchStatus = document.getElementById('search-status');
const noResults = document.getElementById('no-results');

if (searchInput && searchStatus && noResults) {
  const updateResults = () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visibleCount = 0;

    for (const card of subjectCards) {
      const matches = card.textContent.toLocaleLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    }

    noResults.hidden = visibleCount > 0;
    searchStatus.textContent = query
      ? `${visibleCount} ${visibleCount === 1 ? 'subject' : 'subjects'} found`
      : '';
  };

  searchInput.addEventListener('input', updateResults);
}
