/* ==========================================================================
   Rick and Morty System - Module 2: Character Management (Gestión de Personajes)
   Fetches, displays, searches, sorts, details and edits characters.
   ========================================================================== */

const CharactersModule = (() => {
  const EDITS_KEY = 'rm_system_character_edits';
  const API_URL = 'https://rickandmortyapi.com/api/character';

  let rawCharacters = [];
  let currentSort = { column: 'id', direction: 'asc' };
  let searchTerm = '';

  // Get local custom edits object
  const getLocalEdits = () => {
    return JSON.parse(localStorage.getItem(EDITS_KEY)) || {};
  };

  // Save local custom edit for a character
  const saveLocalEdit = (id, updatedData) => {
    const edits = getLocalEdits();
    edits[id] = { ...edits[id], ...updatedData };
    localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
  };

  // Fetch character list with offline cache support
  const fetchCharacters = async () => {
    try {
      // Fetch up to 3 pages (60 characters) for rich dataset demonstration
      const pagePromises = [
        fetch(`${API_URL}?page=1`).then(res => res.json()),
        fetch(`${API_URL}?page=2`).then(res => res.json()),
        fetch(`${API_URL}?page=3`).then(res => res.json())
      ];

      const results = await Promise.all(pagePromises);
      let characters = [];
      results.forEach(res => {
        if (res.results) characters = characters.concat(res.results);
      });

      rawCharacters = characters;
      return applyEditsToCharacters(rawCharacters);
    } catch (error) {
      console.warn('Error fetching characters online. Loading cached fallback:', error);
      // Fallback if offline and initial fetch failed
      const cached = localStorage.getItem('rm_cached_characters');
      if (cached) {
        rawCharacters = JSON.parse(cached);
      }
      return applyEditsToCharacters(rawCharacters);
    }
  };

  // Apply local user modifications over original API data
  const applyEditsToCharacters = (list) => {
    const edits = getLocalEdits();
    // Cache base data
    if (list.length > 0) {
      localStorage.setItem('rm_cached_characters', JSON.stringify(list));
    }
    return list.map(char => {
      if (edits[char.id]) {
        return { ...char, ...edits[char.id] };
      }
      return char;
    });
  };

  // Filter and sort character list
  const getProcessedCharacters = () => {
    let list = applyEditsToCharacters(rawCharacters);

    // Filter by name (search in real time)
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter(c => c.name.toLowerCase().includes(term));
    }

    // Sort by selected column
    list.sort((a, b) => {
      let valA = a[currentSort.column] ?? '';
      let valB = b[currentSort.column] ?? '';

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

  const getCharacterById = (id) => {
    const list = applyEditsToCharacters(rawCharacters);
    return list.find(c => String(c.id) === String(id));
  };

  const updateCharacter = (id, formData) => {
    saveLocalEdit(id, formData);
  };

  return {
    fetchCharacters,
    getProcessedCharacters,
    setSearchTerm,
    toggleSort,
    getSortState,
    getCharacterById,
    updateCharacter
  };
})();
