/* ==========================================================================
   Rick and Morty System - Module 3: Episode Management (Gestión de Episodios)
   Fetches, displays, searches, sorts, details and edits episodes.
   ========================================================================== */

const EpisodesModule = (() => {
  const EDITS_KEY = 'rm_system_episode_edits';
  const API_URL = 'https://rickandmortyapi.com/api/episode';

  let rawEpisodes = [];
  let currentSort = { column: 'id', direction: 'asc' };
  let searchTerm = '';

  const getLocalEdits = () => {
    return JSON.parse(localStorage.getItem(EDITS_KEY)) || {};
  };

  const saveLocalEdit = (id, updatedData) => {
    const edits = getLocalEdits();
    edits[id] = { ...edits[id], ...updatedData };
    localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
  };

  const fetchEpisodes = async () => {
    try {
      const pagePromises = [
        fetch(`${API_URL}?page=1`).then(res => res.json()),
        fetch(`${API_URL}?page=2`).then(res => res.json()),
        fetch(`${API_URL}?page=3`).then(res => res.json())
      ];

      const results = await Promise.all(pagePromises);
      let episodes = [];
      results.forEach(res => {
        if (res.results) episodes = episodes.concat(res.results);
      });

      rawEpisodes = episodes;
      return applyEditsToEpisodes(rawEpisodes);
    } catch (error) {
      console.warn('Error fetching episodes online. Loading cached fallback:', error);
      const cached = localStorage.getItem('rm_cached_episodes');
      if (cached) {
        rawEpisodes = JSON.parse(cached);
      }
      return applyEditsToEpisodes(rawEpisodes);
    }
  };

  const applyEditsToEpisodes = (list) => {
    const edits = getLocalEdits();
    if (list.length > 0) {
      localStorage.setItem('rm_cached_episodes', JSON.stringify(list));
    }
    return list.map(ep => {
      if (edits[ep.id]) {
        return { ...ep, ...edits[ep.id] };
      }
      return ep;
    });
  };

  const getProcessedEpisodes = () => {
    let list = applyEditsToEpisodes(rawEpisodes);

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter(ep => ep.name.toLowerCase().includes(term));
    }

    list.sort((a, b) => {
      let colKey = currentSort.column;
      // map property names to matching keys
      if (colKey === 'air_date') colKey = 'air_date';
      if (colKey === 'episode') colKey = 'episode';

      let valA = a[colKey] ?? '';
      let valB = b[colKey] ?? '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return currentSort.direction === 'asc' ? valA - valB : valB - valA;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();

      if (valA < valB) return currentSort.direction === 'asc' ? -1 : 1;
      if (valA > valB) return currentSort.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  };

  const setSearchTerm = (term) => {
    searchTerm = term;
  };

  const toggleSort = (column) => {
    if (currentSort.column === column) {
      currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      currentSort.column = column;
      currentSort.direction = 'asc';
    }
  };

  const getSortState = () => currentSort;

  const getEpisodeById = (id) => {
    const list = applyEditsToEpisodes(rawEpisodes);
    return list.find(e => String(e.id) === String(id));
  };

  const updateEpisode = (id, formData) => {
    saveLocalEdit(id, formData);
  };

  return {
    fetchEpisodes,
    getProcessedEpisodes,
    setSearchTerm,
    toggleSort,
    getSortState,
    getEpisodeById,
    updateEpisode
  };
})();
